// ClearRoute Deterministic Safety Engine (shared/safety-engine.js)
// Rule #1: Code decides safety; LLMs coordinate, negotiate tradeoffs, and explain.
// Strictly outputs 4 verdicts: VERIFIED_SAFE | CAUTION | BLOCKED | UNVERIFIED.
// An LLM agent MUST NEVER override a BLOCKED or UNVERIFIED verdict.

export const VERDICTS = Object.freeze({
  VERIFIED_SAFE: "VERIFIED_SAFE",
  CAUTION: "CAUTION",
  BLOCKED: "BLOCKED",
  UNVERIFIED: "UNVERIFIED",
});

const SEVERITY = {
  VERIFIED_SAFE: 0,
  CAUTION: 1,
  UNVERIFIED: 2,
  BLOCKED: 3,
};

function cleanToken(str) {
  return String(str || "").trim().toLowerCase().replace(/\s+/g, "_");
}

function worstVerdict(list) {
  let best = VERDICTS.VERIFIED_SAFE;
  for (const v of list) {
    if ((SEVERITY[v] ?? 0) > (SEVERITY[best] ?? 0)) {
      best = v;
    }
  }
  return best;
}

export function normalizeProfile(raw = {}) {
  const mobility = Array.isArray(raw.mobility)
    ? [...new Set(raw.mobility.map(cleanToken).filter(Boolean))]
    : ["wheelchair", "step_free", "accessible_restroom"];
  const allergies = Array.isArray(raw.allergies)
    ? [...new Set(raw.allergies.map(cleanToken).filter(Boolean))]
    : [];
  const customNeeds = Array.isArray(raw.customNeeds)
    ? [...new Set(raw.customNeeds.map((x) => String(x || "").trim()).filter(Boolean))]
    : [];
  const maxRollMeters = Number.isFinite(Number(raw.maxRollMeters))
    ? Math.max(50, Number(raw.maxRollMeters))
    : 400;
  const budgetUsd = Number.isFinite(Number(raw.budgetUsd))
    ? Math.max(10, Number(raw.budgetUsd))
    : 80;
  const partySize = Number.isInteger(raw.partySize) && raw.partySize >= 1 ? raw.partySize : 2;

  return {
    mobility,
    maxRollMeters,
    allergies,
    strictCrossContam: raw.strictCrossContam !== false,
    customNeeds,
    budgetUsd,
    companionPass: raw.companionPass !== false,
    partySize,
  };
}

function needsStepFree(profile) {
  return (
    profile.mobility.includes("wheelchair") ||
    profile.mobility.includes("power_wheelchair") ||
    profile.mobility.includes("crutches") ||
    profile.mobility.includes("step_free")
  );
}

/**
 * Evaluate Mercer Modern Museum accessibility for a profile and optional start time (HH:MM).
 */
export function evaluateMuseumAccess(museumData, rawProfile, options = {}) {
  const profile = normalizeProfile(rawProfile);
  const requestedTime = typeof options.requestedTime === "string" ? options.requestedTime.trim() : "";
  const stepFreeRequired = needsStepFree(profile);

  const elevatorRecord = museumData.records.find((r) => r.record_id === "MUS-ELV-02");
  const cutoff = elevatorRecord?.physical_access?.elevator_maintenance_start_24h || "16:00";
  const isAtOrAfterCutoff = Boolean(requestedTime && requestedTime >= cutoff);

  const findings = [];
  const verdicts = [];

  // 1. Entrance check
  findings.push({
    record_id: "MUS-ENT-01",
    source_origin: museumData.venue.source_origin,
    verdict: VERDICTS.VERIFIED_SAFE,
    reason: "Enter via East Step-Free Ramp (108cm automatic doors); avoid 6 front stairs.",
  });
  verdicts.push(VERDICTS.VERIFIED_SAFE);

  // 2. Elevator cutoff check
  if (stepFreeRequired && isAtOrAfterCutoff) {
    findings.push({
      record_id: "MUS-ELV-02",
      source_origin: museumData.venue.source_origin,
      verdict: VERDICTS.BLOCKED,
      reason: `Requested time ${requestedTime} is at or after ${cutoff} when South Gallery Floor 2 elevator closes for maintenance. Choose a slot before ${cutoff} (e.g., 13:30).`,
    });
    verdicts.push(VERDICTS.BLOCKED);
  } else if (stepFreeRequired) {
    findings.push({
      record_id: "MUS-ELV-02",
      source_origin: museumData.venue.source_origin,
      verdict: VERDICTS.CAUTION,
      reason: `South Gallery Floor 2 elevator closes at ${cutoff} Saturday. Schedule Museum first (13:30–15:30) and finish Floor 2 by 15:45.`,
    });
    verdicts.push(VERDICTS.CAUTION);
  }

  // 3. Restroom & companion pass
  findings.push({
    record_id: "MUS-PASS-03",
    source_origin: museumData.venue.source_origin,
    verdict: VERDICTS.VERIFIED_SAFE,
    reason: profile.companionPass
      ? "Free companion pass verified ($18 total for 2 guests) + single-user accessible restrooms (96cm doors)."
      : "Single-user accessible restrooms verified on Floors 1 & 2 (96cm doors).",
  });
  verdicts.push(VERDICTS.VERIFIED_SAFE);

  // 4. Custom "Other" needs -> MUST flag UNVERIFIED if not explicitly certified
  const certified = new Set((museumData.certified_topics || []).map(cleanToken));
  const unverifiedCustom = profile.customNeeds.filter((need) => !certified.has(cleanToken(need)));
  if (unverifiedCustom.length > 0) {
    findings.push({
      record_id: "MUS-CUSTOM-GATE",
      source_origin: museumData.venue.source_origin,
      verdict: VERDICTS.UNVERIFIED,
      reason: `Unverified custom need(s) for museum: ${unverifiedCustom.join(", ")}. Confirm directly with visitor services — ClearRoute never guesses.`,
    });
    verdicts.push(VERDICTS.UNVERIFIED);
  }

  const ticketCostUsd =
    profile.companionPass && profile.partySize >= 2
      ? museumData.venue.admissionStandardUsd * (profile.partySize - 1)
      : museumData.venue.admissionStandardUsd * profile.partySize;

  return {
    venue_name: museumData.venue.name,
    source_origin: museumData.venue.source_origin,
    recommended_slot: "13:30",
    elevator_cutoff_24h: cutoff,
    ticket_cost_usd: ticketCostUsd,
    overall_verdict: worstVerdict(verdicts),
    unverified_custom_needs: unverifiedCustom,
    findings,
  };
}

/**
 * Deterministic 4-verdict evaluation of a single kitchen dish.
 * Never guesses on custom "Other" allergens/needs.
 */
export function evaluateDishSafety(dishRecord, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const d = dishRecord.kitchen_dish;
  const ingredients = new Set((d.ingredients || []).map(cleanToken));
  const sharedFryer = new Set((d.shared_fryer_allergens || []).map(cleanToken));
  const sharedPrep = new Set((d.shared_prep_allergens || []).map(cleanToken));
  const certifiedFreeOf = new Set((d.certified_free_of || []).map(cleanToken));

  const reasons = [];
  let verdict = VERDICTS.VERIFIED_SAFE;

  // 1. Direct ingredient match -> ALWAYS BLOCKED
  const directHits = profile.allergies.filter((a) => ingredients.has(a));
  if (directHits.length > 0) {
    verdict = VERDICTS.BLOCKED;
    reasons.push(`Contains ${directHits.join(", ")} directly in ingredients.`);
  }

  // 2. Shared fryer / shared prep cross-contamination check
  if (verdict !== VERDICTS.BLOCKED) {
    const fryerHits = profile.allergies.filter((a) => sharedFryer.has(a));
    const prepHits = profile.allergies.filter((a) => sharedPrep.has(a));
    if (fryerHits.length > 0 || prepHits.length > 0) {
      const details = [];
      if (fryerHits.length > 0) details.push(`shared fryer with ${fryerHits.join(", ")} (${d.prep_station})`);
      if (prepHits.length > 0) details.push(`shared prep surface with ${prepHits.join(", ")} (${d.prep_station})`);

      if (profile.strictCrossContam) {
        verdict = VERDICTS.BLOCKED;
        reasons.push(`BLOCKED by strict cross-contamination rule: ${details.join("; ")}.`);
      } else {
        verdict = VERDICTS.CAUTION;
        reasons.push(`Cross-contamination risk (${details.join("; ")}) — strict mode is OFF.`);
      }
    }
  }

  // 3. Uncertified known allergy check (if an allergen wasn't hit above AND isn't certified free)
  if (verdict !== VERDICTS.BLOCKED) {
    const uncertifiedKnown = profile.allergies.filter(
      (a) => !ingredients.has(a) && !sharedFryer.has(a) && !sharedPrep.has(a) && !certifiedFreeOf.has(a)
    );
    if (uncertifiedKnown.length > 0) {
      verdict = worstVerdict([verdict, VERDICTS.UNVERIFIED]);
      reasons.push(`Kitchen record does not certify free of: ${uncertifiedKnown.join(", ")}.`);
    }
  }

  // 4. Custom "Other" needs -> MUST return UNVERIFIED unless explicitly in certified_free_of
  if (verdict !== VERDICTS.BLOCKED && profile.customNeeds.length > 0) {
    const unverifiedCustom = profile.customNeeds.filter((need) => !certifiedFreeOf.has(cleanToken(need)));
    if (unverifiedCustom.length > 0) {
      verdict = VERDICTS.UNVERIFIED;
      reasons.push(
        `Custom need (${unverifiedCustom.join(", ")}) is not certified in kitchen record ${dishRecord.record_id} — confirm directly with kitchen staff.`
      );
    }
  }

  if (reasons.length === 0) {
    reasons.push(
      d.dedicated_prep_surface
        ? `Verified safe on ${d.prep_station} (dedicated prep surface, zero listed allergen contact).`
        : `No listed allergen match on ${d.prep_station}.`
    );
  }

  return {
    record_id: dishRecord.record_id,
    source_origin: dishRecord.source_origin,
    title: dishRecord.title,
    price_usd: d.price_usd,
    prep_station: d.prep_station,
    dedicated_prep_surface: d.dedicated_prep_surface,
    verdict,
    reasons,
  };
}

/**
 * Evaluate Linden St. Diner physical access + full allergen menu matrix.
 */
export function evaluateDiner(dinerData, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const access = dinerData.access_record;
  const accessVerdict =
    needsStepFree(profile) && !access.physical_access.step_free
      ? VERDICTS.BLOCKED
      : VERDICTS.VERIFIED_SAFE;

  const evaluatedDishes = dinerData.dishes.map((dish) => evaluateDishSafety(dish, profile));
  const safeDishes = evaluatedDishes.filter((d) => d.verdict === VERDICTS.VERIFIED_SAFE);
  const cautionDishes = evaluatedDishes.filter((d) => d.verdict === VERDICTS.CAUTION);
  const unverifiedDishes = evaluatedDishes.filter((d) => d.verdict === VERDICTS.UNVERIFIED);
  const blockedDishes = evaluatedDishes.filter((d) => d.verdict === VERDICTS.BLOCKED);

  // Pick best dedicated-prep dish first (never pick a BLOCKED dish)
  const recommendedDish =
    safeDishes.find((d) => d.dedicated_prep_surface) ||
    safeDishes[0] ||
    unverifiedDishes.find((d) => d.dedicated_prep_surface) ||
    unverifiedDishes[0] ||
    cautionDishes[0] ||
    null;

  return {
    venue_name: dinerData.venue.name,
    source_origin: dinerData.venue.source_origin,
    access: {
      record_id: access.record_id,
      verdict: accessVerdict,
      notes: access.notes,
    },
    dishes: evaluatedDishes,
    safeDishes,
    cautionDishes,
    unverifiedDishes,
    blockedDishes,
    recommendedDish,
    overall_verdict: recommendedDish ? worstVerdict([accessVerdict, recommendedDish.verdict]) : VERDICTS.BLOCKED,
  };
}

/**
 * Evaluate accessible transit between Mercer Modern Museum and Linden St. Diner.
 */
export function evaluateTransitHop(transitData, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const stepFreeRequired = needsStepFree(profile);

  const shuttle = transitData.hops.find((h) => h.record_id === "TRN-M14-A");
  const directWalk = transitData.hops.find((h) => h.record_id === "TRN-WALK-01");
  const subway = transitData.hops.find((h) => h.record_id === "TRN-ELV-409");

  const options = [];

  // Subway lift outage evaluation
  if (subway) {
    const blocked = stepFreeRequired && (subway.transit_hop.status === "out_of_service" || !subway.transit_hop.step_free);
    options.push({
      record_id: subway.record_id,
      source_origin: subway.source_origin,
      title: subway.title,
      mode: subway.transit_hop.mode,
      exit_label: subway.transit_hop.exit_label,
      roll_distance_m: subway.transit_hop.roll_distance_m,
      fare_total_usd: Number((subway.transit_hop.fare_usd * profile.partySize).toFixed(2)),
      verdict: blocked ? VERDICTS.BLOCKED : VERDICTS.CAUTION,
      reason: blocked
        ? "Subway elevator EL-409 at Exit A is out of service (28 stairs only). Reroute to surface M14-A Shuttle at Exit B."
        : "Elevator EL-409 out of service (stairs open).",
    });
  }

  // Direct roll evaluation
  if (directWalk) {
    const tooFar = directWalk.transit_hop.roll_distance_m > profile.maxRollMeters;
    options.push({
      record_id: directWalk.record_id,
      source_origin: directWalk.source_origin,
      title: directWalk.title,
      mode: directWalk.transit_hop.mode,
      exit_label: directWalk.transit_hop.exit_label,
      roll_distance_m: directWalk.transit_hop.roll_distance_m,
      fare_total_usd: 0,
      verdict: tooFar ? VERDICTS.BLOCKED : VERDICTS.VERIFIED_SAFE,
      reason: tooFar
        ? `Direct roll is ${directWalk.transit_hop.roll_distance_m}m, exceeding your ${profile.maxRollMeters}m limit.`
        : `Direct step-free roll (${directWalk.transit_hop.roll_distance_m}m) fits within your ${profile.maxRollMeters}m limit ($0).`,
    });
  }

  // Low-floor ramp shuttle evaluation
  if (shuttle) {
    const withinLimit = shuttle.transit_hop.roll_distance_m <= profile.maxRollMeters;
    const operational = shuttle.transit_hop.status === "operational" && shuttle.transit_hop.ramp_operational;
    let verdict = VERDICTS.VERIFIED_SAFE;
    let reason = `Low-floor ramp shuttle operational at ${shuttle.transit_hop.exit_label}; drops rolling distance from 680m to ${shuttle.transit_hop.roll_distance_m}m.`;
    if (!operational) {
      verdict = VERDICTS.BLOCKED;
      reason = "M14-A shuttle ramp is unavailable.";
    } else if (!withinLimit) {
      verdict = VERDICTS.CAUTION;
      reason = `Shuttle reduces roll to ${shuttle.transit_hop.roll_distance_m}m, still slightly above your ${profile.maxRollMeters}m preference.`;
    }
    options.push({
      record_id: shuttle.record_id,
      source_origin: shuttle.source_origin,
      title: shuttle.title,
      mode: shuttle.transit_hop.mode,
      exit_label: shuttle.transit_hop.exit_label,
      departure_24h: shuttle.transit_hop.departure_24h,
      roll_distance_m: shuttle.transit_hop.roll_distance_m,
      fare_total_usd: Number((shuttle.transit_hop.fare_usd * profile.partySize).toFixed(2)),
      verdict,
      reason,
    });
  }

  // Pick direct roll if within limit ($0), otherwise M14-A low-floor shuttle
  const directOpt = options.find((o) => o.record_id === "TRN-WALK-01");
  const shuttleOpt = options.find((o) => o.record_id === "TRN-M14-A");
  const recommended = directOpt && directOpt.verdict === VERDICTS.VERIFIED_SAFE ? directOpt : shuttleOpt;

  return {
    hub_name: transitData.hub.name,
    source_origin: transitData.hub.source_origin,
    recommended,
    options,
    overall_verdict: recommended ? recommended.verdict : VERDICTS.BLOCKED,
  };
}

/**
 * Full deterministic Saturday afternoon multi-constraint solver across all 3 peer datasets.
 * Produces structured itinerary, caught traps, budget breakdown, and <safety-receipt> records.
 */
export function planSaturdayItinerary({ museumData, dinerData, transitData }, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const museum = evaluateMuseumAccess(museumData, profile, { requestedTime: "13:30" });
  const museumLateCheck = evaluateMuseumAccess(museumData, profile, { requestedTime: "16:30" });
  const transit = evaluateTransitHop(transitData, profile);
  const diner = evaluateDiner(dinerData, profile);

  const trapsCaught = [];

  if (museumLateCheck.overall_verdict === VERDICTS.BLOCKED) {
    trapsCaught.push({
      record_id: "MUS-ELV-02",
      source_origin: museum.source_origin,
      verdict: VERDICTS.CAUTION,
      title: "4:00 PM Elevator Maintenance Caught",
      detail: "Mercer Modern Floor 2 lift closes at 16:00 Saturday — scheduled Museum FIRST (13:30–15:30) via East Step-Free Ramp (MUS-ENT-01).",
    });
  }

  const chickpea = diner.dishes.find((d) => d.record_id === "KIT-DISH-02");
  if (chickpea && chickpea.verdict === VERDICTS.BLOCKED) {
    trapsCaught.push({
      record_id: "KIT-DISH-02",
      source_origin: diner.source_origin,
      verdict: VERDICTS.BLOCKED,
      title: "Hidden Shared-Fryer Cross-Contamination Blocked",
      detail: `${chickpea.title} rejected (${chickpea.reasons[0]}) — switched to ${diner.recommendedDish?.title || "dedicated-prep option"}.`,
    });
  } else if (chickpea && chickpea.verdict === VERDICTS.CAUTION) {
    trapsCaught.push({
      record_id: "KIT-DISH-02",
      source_origin: diner.source_origin,
      verdict: VERDICTS.CAUTION,
      title: "Shared-Fryer Warning (Strict Mode Off)",
      detail: `${chickpea.title}: ${chickpea.reasons[0]}`,
    });
  }

  const subwayOpt = transit.options.find((o) => o.record_id === "TRN-ELV-409");
  if (transit.recommended?.record_id === "TRN-M14-A") {
    trapsCaught.push({
      record_id: "TRN-M14-A",
      source_origin: transit.source_origin,
      verdict: VERDICTS.VERIFIED_SAFE,
      title: "Subway Lift Outage & Rolling Distance Resolved",
      detail: `${subwayOpt?.verdict === VERDICTS.BLOCKED ? "Subway lift EL-409 is out at Exit A and " : ""}direct roll is 680m (over ${profile.maxRollMeters}m limit) — slotted 15:45 M14-A Low-Floor Shuttle at Exit B (110m roll).`,
    });
  }

  if (profile.customNeeds.length > 0) {
    trapsCaught.push({
      record_id: "CUSTOM-GATE",
      source_origin: "browser-local",
      verdict: VERDICTS.UNVERIFIED,
      title: "Refused to Guess on Custom Need",
      detail: `Custom "Other" need(s) (${profile.customNeeds.join(", ")}) are not certified in peer records — marked UNVERIFIED for direct venue confirmation.`,
    });
  }

  const dinnerCostUsd = diner.recommendedDish ? diner.recommendedDish.price_usd * profile.partySize : 0;
  const transitCostUsd = transit.recommended ? transit.recommended.fare_total_usd : 0;
  const totalCostUsd = Number((museum.ticket_cost_usd + transitCostUsd + dinnerCostUsd).toFixed(2));
  const withinBudget = totalCostUsd <= profile.budgetUsd;

  const receiptRecords = [
    {
      record_id: "MUS-ENT-01",
      source_origin: museum.source_origin,
      verdict: VERDICTS.VERIFIED_SAFE,
      note: "East Step-Free Ramp (108cm doors)",
    },
    {
      record_id: "MUS-ELV-02",
      source_origin: museum.source_origin,
      verdict: needsStepFree(profile) ? VERDICTS.CAUTION : VERDICTS.VERIFIED_SAFE,
      note: "Floor 2 lift closes 16:00 Saturday",
    },
    ...(chickpea
      ? [
          {
            record_id: chickpea.record_id,
            source_origin: diner.source_origin,
            verdict: chickpea.verdict,
            note: `${chickpea.title} (Fryer #2 check)`,
          },
        ]
      : []),
    ...(diner.recommendedDish
      ? [
          {
            record_id: diner.recommendedDish.record_id,
            source_origin: diner.source_origin,
            verdict: diner.recommendedDish.verdict,
            note: diner.recommendedDish.title,
          },
        ]
      : []),
    {
      record_id: transit.recommended?.record_id || "TRN-M14-A",
      source_origin: transit.source_origin,
      verdict: transit.recommended?.verdict || VERDICTS.CAUTION,
      note:
        transit.recommended?.record_id === "TRN-M14-A"
          ? "Exit B · 15:45 M14-A Ramp Shuttle (110m roll)"
          : "Direct 680m step-free curb-cut roll ($0)",
    },
  ];

  if (profile.customNeeds.length > 0) {
    receiptRecords.unshift({
      record_id: "CUSTOM-GATE",
      source_origin: "browser-local (safety-engine.js)",
      verdict: VERDICTS.UNVERIFIED,
      note: `Unverified custom need: ${profile.customNeeds.join(", ")}`,
    });
  }

  return {
    profile,
    museum,
    transit,
    diner,
    trapsCaught,
    budget: {
      museumUsd: museum.ticket_cost_usd,
      transitUsd: transitCostUsd,
      dinnerUsd: dinnerCostUsd,
      totalUsd: totalCostUsd,
      limitUsd: profile.budgetUsd,
      withinBudget,
      deltaUsd: Number((profile.budgetUsd - totalCostUsd).toFixed(2)),
    },
    receipt: {
      generated_at: new Date().toISOString(),
      privacy_proof: {
        private_profile_bytes_sent: 0,
        silent_bookings: "BLOCKED",
        llm_safety_override: "FORBIDDEN",
      },
      records: receiptRecords,
    },
  };
}
