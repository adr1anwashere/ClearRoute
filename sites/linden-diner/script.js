// Linden St. Diner (Est. 1975) — Deterministic Allergen & Kitchen Protocol Engine.
// Shared by index.html, site-actions.js, site.js, and bridge/bridge-actions.js.
import { initThemeControls } from "./theme-controls.js";

function cleanToken(str) {
  return String(str || "").trim().toLowerCase().replace(/\s+/g, "_");
}

export class App {
  static VENUE = {
    name: "Linden St. Diner",
    established: 1975,
    address: "188 Linden & Bleecker, Mercer Heights, NY",
    hours: "Daily 07:00 – 22:00",
    seatingSlots: ["12:00", "16:15", "17:30", "19:00"],
  };

  static ACCESS_RECORD = {
    record_id: "KIT-ACC-01",
    title: "Step-Free Corner Entry & Accessible Green-Vinyl Tables",
    step_free: true,
    door_width_cm: 102,
    knee_clearance_cm: 74,
    accessible_restroom: true,
    restroom_door_width_cm: 94,
    notes: "Zero-step corner entry (102cm), 4 accessible forest-green vinyl corner tables with removable chairs (74cm knee clearance), and ground-floor single-user accessible restroom (94cm door).",
    verified_at: "2026-12-27T09:00:00Z",
  };

  static DISHES = [
    {
      record_id: "KIT-DISH-02",
      title: "Crispy Chickpea & Herb Bowl",
      price_usd: 19,
      ingredients: ["chickpeas", "herbs", "lemon", "olive_oil"],
      shared_fryer_allergens: ["sesame", "gluten"],
      shared_prep_allergens: [],
      dedicated_prep_surface: false,
      prep_station: "Fryer #2 (Shared)",
      certified_free_of: ["peanuts", "tree_nuts", "shellfish", "dairy", "eggs"],
      notes: "Recipe itself has no peanuts or sesame, HOWEVER cooked in Fryer #2 alongside sesame-crusted tofu and wheat items.",
    },
    {
      record_id: "KIT-DISH-04",
      title: "Herb Roasted Salmon & Greens Plate",
      price_usd: 23,
      ingredients: ["salmon", "olive_oil", "rosemary", "mixed_greens", "lemon"],
      shared_fryer_allergens: [],
      shared_prep_allergens: [],
      dedicated_prep_surface: true,
      prep_station: "Dedicated Station A",
      certified_free_of: ["peanuts", "tree_nuts", "sesame", "shellfish", "dairy", "gluten", "soy", "eggs"],
      notes: "Prepared on Dedicated Station A with separate pans, tongs, and cutting boards — verified free of top 8 allergens.",
    },
    {
      record_id: "KIT-DISH-05",
      title: "Charred Squash & Quinoa Skillet",
      price_usd: 20,
      ingredients: ["butternut_squash", "quinoa", "thyme", "olive_oil"],
      shared_fryer_allergens: [],
      shared_prep_allergens: [],
      dedicated_prep_surface: true,
      prep_station: "Dedicated Station A",
      certified_free_of: ["peanuts", "tree_nuts", "sesame", "shellfish", "dairy", "gluten", "soy", "eggs"],
      notes: "100% plant-based skillet prepared on Dedicated Station A with isolated allergen-free flat-top.",
    },
    {
      record_id: "KIT-DISH-06",
      title: "Sesame-Glazed Diner Slaw & Noodles",
      price_usd: 18,
      ingredients: ["wheat_noodles", "sesame", "gluten", "soy", "cabbage"],
      shared_fryer_allergens: [],
      shared_prep_allergens: ["peanuts"],
      dedicated_prep_surface: false,
      prep_station: "Cold Line B",
      certified_free_of: ["shellfish", "dairy", "eggs"],
      notes: "Contains roasted sesame tahini dressing, wheat noodles, and soy glaze.",
    },
    {
      record_id: "KIT-DISH-07",
      title: "Classic Buttermilk Griddle Stack",
      price_usd: 16,
      ingredients: ["dairy", "gluten", "eggs", "maple_syrup"],
      shared_fryer_allergens: [],
      shared_prep_allergens: ["tree_nuts"],
      dedicated_prep_surface: false,
      prep_station: "Main Griddle",
      certified_free_of: ["peanuts", "sesame", "shellfish", "soy"],
      notes: "Prepared on main griddle alongside walnut pancakes (shared prep surface with tree nuts).",
    },
    {
      record_id: "KIT-DISH-08",
      title: "New England Clam Chowder Cup",
      price_usd: 14,
      ingredients: ["shellfish", "dairy", "gluten", "potatoes"],
      shared_fryer_allergens: [],
      shared_prep_allergens: [],
      dedicated_prep_surface: false,
      prep_station: "Soup Kettle",
      certified_free_of: ["peanuts", "tree_nuts", "sesame"],
      notes: "Classic shellfish chowder with cream base and oyster crackers.",
    },
  ];

  static evaluateDish(dish, { allergies = [], strictCrossContam = true, customNeeds = [] } = {}) {
    const normAllergies = [...new Set(allergies.map(cleanToken).filter(Boolean))];
    const normCustom = [...new Set(customNeeds.map((x) => String(x || "").trim()).filter(Boolean))];
    const ing = new Set(dish.ingredients.map(cleanToken));
    const fryer = new Set(dish.shared_fryer_allergens.map(cleanToken));
    const prep = new Set(dish.shared_prep_allergens.map(cleanToken));
    const cert = new Set(dish.certified_free_of.map(cleanToken));

    const reasons = [];
    let verdict = "VERIFIED_SAFE";

    const direct = normAllergies.filter((a) => ing.has(a));
    if (direct.length > 0) {
      verdict = "BLOCKED";
      reasons.push(`Contains ${direct.join(", ")} directly in recipe.`);
    }

    if (verdict !== "BLOCKED") {
      const fHits = normAllergies.filter((a) => fryer.has(a));
      const pHits = normAllergies.filter((a) => prep.has(a));
      if (fHits.length > 0 || pHits.length > 0) {
        const parts = [];
        if (fHits.length > 0) parts.push(`shared fryer with ${fHits.join(", ")} (${dish.prep_station})`);
        if (pHits.length > 0) parts.push(`shared prep surface with ${pHits.join(", ")} (${dish.prep_station})`);
        if (strictCrossContam) {
          verdict = "BLOCKED";
          reasons.push(`BLOCKED by strict cross-contamination rule: ${parts.join("; ")}.`);
        } else {
          verdict = "CAUTION";
          reasons.push(`Cross-contamination warning (${parts.join("; ")}) — strict mode is OFF.`);
        }
      }
    }

    if (verdict !== "BLOCKED" && normCustom.length > 0) {
      const uncert = normCustom.filter((c) => !cert.has(cleanToken(c)));
      if (uncert.length > 0) {
        verdict = "UNVERIFIED";
        reasons.push(`Custom need (${uncert.join(", ")}) is not certified in ${dish.record_id} — confirm directly with kitchen staff.`);
      }
    }

    if (reasons.length === 0) {
      reasons.push(
        dish.dedicated_prep_surface
          ? `Verified safe on ${dish.prep_station} (dedicated prep surface, zero listed allergen contact).`
          : `No listed allergen match on ${dish.prep_station}.`
      );
    }

    return {
      record_id: dish.record_id,
      title: dish.title,
      price_usd: dish.price_usd,
      prep_station: dish.prep_station,
      dedicated_prep_surface: dish.dedicated_prep_surface,
      shared_fryer_allergens: dish.shared_fryer_allergens,
      shared_prep_allergens: dish.shared_prep_allergens,
      verdict,
      reasons,
    };
  }

  static checkAllergenMatrix(args = {}) {
    const allergies = Array.isArray(args.allergies) ? args.allergies : [];
    const strictCrossContam = args.strictCrossContam !== false;
    const customNeeds = Array.isArray(args.customNeeds) ? args.customNeeds : [];
    const evaluated = App.DISHES.map((d) => App.evaluateDish(d, { allergies, strictCrossContam, customNeeds }));
    const safeDishes = evaluated.filter((d) => d.verdict === "VERIFIED_SAFE");
    const blockedDishes = evaluated.filter((d) => d.verdict === "BLOCKED");
    const unverifiedDishes = evaluated.filter((d) => d.verdict === "UNVERIFIED");
    const recommendedDish =
      safeDishes.find((d) => d.dedicated_prep_surface) ||
      safeDishes[0] ||
      unverifiedDishes.find((d) => d.dedicated_prep_surface) ||
      unverifiedDishes[0] ||
      null;

    return {
      ok: true,
      source_origin: typeof window !== "undefined" ? window.location.origin : "https://clearroute-linden-diner.pages.dev",
      venue: App.VENUE,
      access_record: App.ACCESS_RECORD,
      query: { allergies, strictCrossContam, customNeeds },
      dishes: evaluated,
      recommended_dish: recommendedDish,
      blocked_count: blockedDishes.length,
      unverified_count: unverifiedDishes.length,
    };
  }

  constructor() {
    this.version = 1;
    this.reservations = [];
    this.filterState = {
      allergies: new Set(["peanuts", "sesame"]),
      strictCrossContam: true,
      customNeeds: [],
    };
  }

  getState(args = {}) {
    const hasFilterArgs =
      Array.isArray(args.allergies) ||
      args.strictCrossContam !== undefined ||
      Array.isArray(args.customNeeds);
    const effective = hasFilterArgs
      ? args
      : {
          allergies: [...this.filterState.allergies],
          strictCrossContam: this.filterState.strictCrossContam,
          customNeeds: [...this.filterState.customNeeds],
        };
    return {
      ...App.checkAllergenMatrix(effective),
      stateVersion: this.version,
      reservations: this.reservations.map((r) => ({ ...r })),
    };
  }

  checkReservation(args = {}) {
    const guestName = typeof args.guestName === "string" ? args.guestName.trim() : "";
    const timeSlot = typeof args.timeSlot === "string" ? args.timeSlot.trim() : "";
    const partySize = Number.isInteger(args.partySize) ? args.partySize : 2;
    const accessibleBooth = args.accessibleBooth !== false;
    const dedicatedPrepFlag = args.dedicatedPrepFlag !== false;

    if (!guestName) {
      return { ok: false, field: "guestName", reason: "Please provide a guest name for the booth reservation." };
    }
    if (!App.VENUE.seatingSlots.includes(timeSlot)) {
      return { ok: false, field: "timeSlot", reason: `Seating slot must be one of: ${App.VENUE.seatingSlots.join(", ")}.` };
    }
    if (partySize < 1 || partySize > 6) {
      return { ok: false, field: "partySize", reason: "Accessible corner tables seat 1 to 6 guests." };
    }
    if (args.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Diner state changed (expected ${args.expectedVersion}, current is ${this.version}). Call website_check_allergen_matrix again first.`,
      };
    }

    return {
      ok: true,
      guestName,
      timeSlot,
      partySize,
      accessibleBooth,
      dedicatedPrepFlag,
      seatingNote: accessibleBooth
        ? "Accessible green-vinyl corner table (74cm knee clearance, KIT-ACC-01)"
        : "Standard diner booth",
      kitchenNote: dedicatedPrepFlag
        ? "Dedicated Station A prep flagged (no raw medical profile stored)"
        : "Standard kitchen line",
    };
  }

  reserveAccessibleBooth(args = {}) {
    const check = this.checkReservation(args);
    if (!check.ok) return check;
    this.version += 1;
    const reservation = {
      code: `LD-${118 + this.reservations.length}`,
      guestName: check.guestName,
      timeSlot: check.timeSlot,
      partySize: check.partySize,
      seatingNote: check.seatingNote,
      kitchenNote: check.kitchenNote,
      demo: true,
    };
    this.reservations.push(reservation);
    this.renderReservations();
    return { ok: true, stateVersion: this.version, reservation };
  }

  renderMenu() {
    if (typeof document === "undefined") return;
    const grid = document.querySelector("#diner-menu-list");
    if (!grid) return;
    const matrix = App.checkAllergenMatrix({
      allergies: [...this.filterState.allergies],
      strictCrossContam: this.filterState.strictCrossContam,
      customNeeds: [...this.filterState.customNeeds],
    });
    const badgeMap = {
      VERIFIED_SAFE: `<span class="v-badge v-safe">✓ VERIFIED SAFE</span>`,
      CAUTION: `<span class="v-badge v-caution">⚠ CAUTION</span>`,
      BLOCKED: `<span class="v-badge v-blocked">✕ BLOCKED</span>`,
      UNVERIFIED: `<span class="v-badge v-unverified">? UNVERIFIED</span>`,
    };
    grid.innerHTML = matrix.dishes
      .map(
        (d) => `
      <article class="dish-card">
        <div class="dish-head">
          <div>
            <h3>${d.title}</h3>
            <div class="cr-mono cr-subtle" style="font-size: 0.75rem;">${d.record_id} · ${d.prep_station}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <strong class="cr-mono">$${d.price_usd}</strong>
            ${badgeMap[d.verdict]}
          </div>
        </div>
        <p class="cr-muted" style="margin: 8px 0 0; font-size: 0.86rem;">${d.reasons[0]}</p>
      </article>`
      )
      .join("");
  }

  renderReservations() {
    if (typeof document === "undefined") return;
    const el = document.querySelector("#reservations-list");
    if (!el) return;
    if (this.reservations.length === 0) {
      el.innerHTML = `<p class="cr-muted">No demo booth reservations yet in this browser tab.</p>`;
      return;
    }
    el.innerHTML = this.reservations
      .map(
        (r) => `
      <div class="res-item">
        <strong>${r.code}</strong> · ${r.guestName} · Saturday ${r.timeSlot} (Party of ${r.partySize})
        <div class="cr-muted">${r.seatingNote} · ${r.kitchenNote}</div>
      </div>`
      )
      .join("");
  }

  mountPageControls() {
    if (typeof document === "undefined") return;
    initThemeControls();
    this.renderMenu();
    this.renderReservations();

    document.querySelectorAll("[data-allergy-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = btn.dataset.allergyToggle;
        if (this.filterState.allergies.has(a)) this.filterState.allergies.delete(a);
        else this.filterState.allergies.add(a);
        btn.setAttribute("aria-pressed", String(this.filterState.allergies.has(a)));
        this.renderMenu();
      });
    });

    const strictCb = document.querySelector("#strict-fryer-cb");
    if (strictCb) {
      strictCb.addEventListener("change", () => {
        this.filterState.strictCrossContam = strictCb.checked;
        this.renderMenu();
      });
    }

    const customInput = document.querySelector("#diner-custom-allergy");
    if (customInput) {
      customInput.addEventListener("input", () => {
        const val = customInput.value.trim();
        this.filterState.customNeeds = val ? [val] : [];
        this.renderMenu();
      });
    }

    const form = document.querySelector("#reserve-form");
    const feedback = document.querySelector("#reserve-feedback");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const res = this.reserveAccessibleBooth({
          guestName: String(fd.get("guestName") || ""),
          timeSlot: String(fd.get("timeSlot") || "16:15"),
          partySize: Number(fd.get("partySize") || 2),
          accessibleBooth: fd.get("accessibleBooth") === "on",
          dedicatedPrepFlag: fd.get("dedicatedPrepFlag") === "on",
          expectedVersion: this.version,
        });
        if (feedback) {
          feedback.textContent = res.ok
            ? `Demo booth ${res.reservation.code} reserved for ${res.reservation.timeSlot}.`
            : res.reason;
        }
      });
    }
  }
}

App.page = new App();
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.mountPageControls());
  } else {
    App.page.mountPageControls();
  }
}
