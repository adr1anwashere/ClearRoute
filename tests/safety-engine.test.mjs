import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { MUSEUM_DATA, DINER_DATA, TRANSIT_DATA } from "../shared/data/mercer-heights.js";
import {
  VERDICTS,
  evaluateMuseumAccess,
  evaluateDishSafety,
  evaluateDiner,
  evaluateTransitHop,
  planSaturdayItinerary,
} from "../shared/safety-engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.resolve(__dirname, "../shared/schema/access-allergen-v1.schema.json");

test("JSON Schema file parses cleanly and defines 4 strict safety verdicts", () => {
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8"));
  assert.equal(schema.properties.schema_version.const, "1.0.0");
  assert.deepEqual(schema.properties.verdict.enum, [
    "VERIFIED_SAFE",
    "CAUTION",
    "BLOCKED",
    "UNVERIFIED",
  ]);
});

test("All Mercer Heights dataset records include valid record_id, schema_version, and HTTPS source_origin", () => {
  const allRecords = [
    ...MUSEUM_DATA.records,
    DINER_DATA.access_record,
    ...DINER_DATA.dishes,
    ...TRANSIT_DATA.hops,
  ];
  const idPattern = /^[A-Z]{3}-[A-Z0-9-]+$/;
  for (const rec of allRecords) {
    assert.equal(rec.schema_version, "1.0.0", `${rec.record_id} schema_version`);
    assert.match(rec.record_id, idPattern, `invalid record_id: ${rec.record_id}`);
    assert.ok(rec.source_origin.startsWith("https://"), `${rec.record_id} must use https origin`);
    assert.ok(rec.verified_at, `${rec.record_id} missing verified_at`);
  }
});

test("Shared fryer trap: Crispy Chickpea Bowl is BLOCKED for sesame under strict mode, CAUTION when strict mode off", () => {
  const chickpea = DINER_DATA.dishes.find((d) => d.record_id === "KIT-DISH-02");
  assert.ok(chickpea);

  const strictRes = evaluateDishSafety(chickpea, {
    allergies: ["peanuts", "sesame"],
    strictCrossContam: true,
  });
  assert.equal(strictRes.verdict, VERDICTS.BLOCKED);
  assert.match(strictRes.reasons[0], /shared fryer/i);

  const relaxedRes = evaluateDishSafety(chickpea, {
    allergies: ["peanuts", "sesame"],
    strictCrossContam: false,
  });
  assert.equal(relaxedRes.verdict, VERDICTS.CAUTION);
  assert.match(relaxedRes.reasons[0], /strict mode is OFF/i);
});

test("Direct allergen match is ALWAYS BLOCKED even when strict cross-contamination is off", () => {
  const noodles = DINER_DATA.dishes.find((d) => d.record_id === "KIT-DISH-06");
  const res = evaluateDishSafety(noodles, {
    allergies: ["sesame"],
    strictCrossContam: false,
  });
  assert.equal(res.verdict, VERDICTS.BLOCKED);
  assert.match(res.reasons[0], /Contains sesame directly/i);
});

test("Dedicated prep dish (Herb Roasted Salmon) is VERIFIED_SAFE for peanut + sesame allergies", () => {
  const salmon = DINER_DATA.dishes.find((d) => d.record_id === "KIT-DISH-04");
  const res = evaluateDishSafety(salmon, {
    allergies: ["peanuts", "sesame"],
    strictCrossContam: true,
    customNeeds: [],
  });
  assert.equal(res.verdict, VERDICTS.VERIFIED_SAFE);
  assert.equal(res.dedicated_prep_surface, true);
});

test("Custom 'Other' need (e.g. Mustard / Latex) forces UNVERIFIED — engine NEVER guesses safe", () => {
  const salmon = DINER_DATA.dishes.find((d) => d.record_id === "KIT-DISH-04");
  const dishRes = evaluateDishSafety(salmon, {
    allergies: ["peanuts", "sesame"],
    strictCrossContam: true,
    customNeeds: ["Mustard"],
  });
  assert.equal(dishRes.verdict, VERDICTS.UNVERIFIED);
  assert.match(dishRes.reasons[0], /Mustard/);
  assert.match(dishRes.reasons[0], /confirm directly/i);

  const museumRes = evaluateMuseumAccess(
    MUSEUM_DATA,
    { mobility: ["wheelchair"], customNeeds: ["Scent-free air filtration"] },
    { requestedTime: "13:30" }
  );
  assert.equal(museumRes.overall_verdict, VERDICTS.UNVERIFIED);
  assert.deepEqual(museumRes.unverified_custom_needs, ["Scent-free air filtration"]);
});

test("Museum elevator maintenance trap: 16:30 is BLOCKED for wheelchair/crutches, 13:30 is CAUTION with MUS-ELV-02", () => {
  const late = evaluateMuseumAccess(MUSEUM_DATA, { mobility: ["wheelchair"] }, { requestedTime: "16:30" });
  assert.equal(late.overall_verdict, VERDICTS.BLOCKED);
  assert.ok(late.findings.some((f) => f.record_id === "MUS-ELV-02" && f.verdict === VERDICTS.BLOCKED));

  const early = evaluateMuseumAccess(MUSEUM_DATA, { mobility: ["crutches"] }, { requestedTime: "13:30" });
  assert.equal(early.overall_verdict, VERDICTS.CAUTION);
  assert.ok(early.findings.some((f) => f.record_id === "MUS-ENT-01" && f.verdict === VERDICTS.VERIFIED_SAFE));
});

test("Transit hop: 400m roll limit selects M14-A Shuttle (110m); 750m allows free direct 680m roll; subway EL-409 is BLOCKED", () => {
  const shortLimit = evaluateTransitHop(TRANSIT_DATA, {
    mobility: ["wheelchair", "step_free"],
    maxRollMeters: 400,
    partySize: 2,
  });
  assert.equal(shortLimit.recommended.record_id, "TRN-M14-A");
  assert.equal(shortLimit.recommended.roll_distance_m, 110);
  assert.equal(shortLimit.recommended.fare_total_usd, 6);
  const subway = shortLimit.options.find((o) => o.record_id === "TRN-ELV-409");
  assert.equal(subway.verdict, VERDICTS.BLOCKED);

  const highLimit = evaluateTransitHop(TRANSIT_DATA, {
    mobility: ["wheelchair", "step_free"],
    maxRollMeters: 750,
    partySize: 2,
  });
  assert.equal(highLimit.recommended.record_id, "TRN-WALK-01");
  assert.equal(highLimit.recommended.fare_total_usd, 0);
});

test("Full Saturday multi-constraint itinerary solver hits $70/$80 budget, catches all 3 traps, and produces provenance receipt", () => {
  const plan = planSaturdayItinerary(
    { museumData: MUSEUM_DATA, dinerData: DINER_DATA, transitData: TRANSIT_DATA },
    {
      mobility: ["wheelchair", "step_free", "accessible_restroom"],
      maxRollMeters: 400,
      allergies: ["peanuts", "sesame"],
      strictCrossContam: true,
      customNeeds: [],
      budgetUsd: 80,
      companionPass: true,
      partySize: 2,
    }
  );

  assert.equal(plan.diner.recommendedDish.record_id, "KIT-DISH-04");
  assert.equal(plan.transit.recommended.record_id, "TRN-M14-A");
  assert.equal(plan.budget.museumUsd, 18);
  assert.equal(plan.budget.transitUsd, 6);
  assert.equal(plan.budget.dinnerUsd, 46);
  assert.equal(plan.budget.totalUsd, 70);
  assert.equal(plan.budget.withinBudget, true);
  assert.equal(plan.trapsCaught.length, 3);
  assert.equal(plan.receipt.privacy_proof.private_profile_bytes_sent, 0);
  assert.ok(plan.receipt.records.some((r) => r.record_id === "KIT-DISH-02" && r.verdict === VERDICTS.BLOCKED));
  assert.ok(plan.receipt.records.some((r) => r.record_id === "KIT-DISH-04" && r.verdict === VERDICTS.VERIFIED_SAFE));
});

test("Diner evaluator detects over-budget when free companion pass is disabled ($88 > $80)", () => {
  const plan = planSaturdayItinerary(
    { museumData: MUSEUM_DATA, dinerData: DINER_DATA, transitData: TRANSIT_DATA },
    {
      mobility: ["wheelchair", "step_free"],
      maxRollMeters: 400,
      allergies: ["peanuts", "sesame"],
      strictCrossContam: true,
      budgetUsd: 80,
      companionPass: false,
      partySize: 2,
    }
  );
  assert.equal(plan.budget.museumUsd, 36);
  assert.equal(plan.budget.totalUsd, 88);
  assert.equal(plan.budget.withinBudget, false);
  assert.equal(plan.budget.deltaUsd, -8);

  const dinerCheck = evaluateDiner(DINER_DATA, { allergies: ["tree_nuts"], strictCrossContam: true });
  const griddle = dinerCheck.dishes.find((d) => d.record_id === "KIT-DISH-07");
  assert.equal(griddle.verdict, VERDICTS.BLOCKED);
});
