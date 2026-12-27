# Development Documentation — Phase 3 (Safety Schema, Datasets & Deterministic Engine)

> **Sprint:** Sprint 2 — Full Product, Safety Engine & Multi-Agent Brain
> **Phase:** Phase 3 — Open Safety Schema, Mercer Heights Datasets & Deterministic `safety-engine.js`
> **Date Completed:** December 27, 2026
> **Status:** ✅ COMPLETE (Exit Gate Passed — 10 / 10 Unit Tests Pass)

---

## 1. Objective
Build the deterministic **"Code Decides Safety; AI Coordinates"** truth layer that powers ClearRoute Hub and all 3 independent Mercer Heights peer sites—guaranteeing that smaller open-weight LLMs (OpenRouter `:free` / Mozilla Otari) can never hallucinate safety or override cross-contamination / elevator / unverified custom-need blocks.

---

## 2. Files Created

| File | Purpose |
| :--- | :--- |
| `shared/schema/access-allergen-v1.schema.json` | Open JSON Schema (Draft 2020-12) for machine-readable `physical_access`, `kitchen_dish`, `transit_hop`, and `elevator_alert` provenance records with strict 4-verdict enum (`VERIFIED_SAFE`, `CAUTION`, `BLOCKED`, `UNVERIFIED`) |
| `shared/data/mercer-heights.js` | Structured, realistic NYC-inspired datasets for **Mercer Modern Museum** (`MUS-ENT-01`, `MUS-ELV-02`, `MUS-PASS-03`, `MUS-SEN-04`), **Linden St. Diner** (`KIT-ACC-01`, `KIT-DISH-02` through `KIT-DISH-08`), and **Mercer Metro Access** (`TRN-M14-A`, `TRN-WALK-01`, `TRN-ELV-409`) — all 100% fictional venues on their HTTPS `.pages.dev` origins |
| `shared/safety-engine.js` | Zero-dependency ES Module usable in both browsers and Node.js implementing `normalizeProfile()`, `evaluateMuseumAccess()`, `evaluateDishSafety()`, `evaluateDiner()`, `evaluateTransitHop()`, and the multi-constraint `planSaturdayItinerary()` tradeoff & provenance-receipt solver |
| `tests/safety-engine.test.mjs` | 10 automated unit tests using Node's built-in `node:test` runner (zero npm dependencies) |

---

## 3. Deterministic Safety Invariants Verified (`node --test tests/safety-engine.test.mjs`)

All **10 / 10 tests passed** in `127ms`:

1. **Schema integrity:** `access-allergen-v1.schema.json` parses cleanly and enforces `schema_version: "1.0.0"` and the 4 strict verdicts.
2. **Dataset provenance integrity:** Every record across Museum, Diner, and Transit has a valid `record_id`, `schema_version`, HTTPS `source_origin`, and `verified_at` timestamp.
3. **Shared-fryer trap (`KIT-DISH-02`):** *Crispy Chickpea & Herb Bowl* contains no sesame in its recipe, **but** shares Fryer #2 with sesame → **`BLOCKED`** when `strictCrossContam: true`, **`CAUTION`** when off.
4. **Direct allergen invariant (`KIT-DISH-06`):** Direct sesame ingredient is **ALWAYS `BLOCKED`**, even when strict cross-contamination mode is disabled.
5. **Dedicated prep safe dish (`KIT-DISH-04`):** *Herb Roasted Salmon & Greens Plate* on Dedicated Station A returns **`VERIFIED_SAFE`** for peanut + sesame allergies.
6. **Custom `"Other"` refusal-to-guess invariant:** Entering uncertified custom needs (`"Mustard"`, `"Scent-free air filtration"`) forces **`UNVERIFIED`** with explicit instruction to confirm directly with the venue — the engine **never** returns `VERIFIED_SAFE` by guessing.
7. **Museum elevator cutoff trap (`MUS-ELV-02`):** Saturday `16:30` returns **`BLOCKED`** for wheelchair/crutches; `13:30` returns **`CAUTION`** with East Step-Free Ramp (`MUS-ENT-01`) guidance.
8. **Transit rolling distance & subway outage (`TRN-M14-A` / `TRN-ELV-409` / `TRN-WALK-01`):**
   - Subway Exit A Lift `EL-409` (`out_of_service`) → **`BLOCKED`** for step-free travelers.
   - `maxRollMeters: 400` → rejects 680m direct roll and selects `TRN-M14-A` Low-Floor Ramp Shuttle at Exit B (`110m` roll, `$6` for 2).
   - `maxRollMeters: 750` → selects free `$0` 680m direct curb-cut roll.
9. **Full Saturday multi-constraint solver:** Automatically catches all 3 traps, hits `$70 / $80` budget (`$18` Museum with free companion pass + `$6` M14-A Shuttle + `$46` Diner), and produces a `<safety-receipt>` payload with `private_profile_bytes_sent: 0`.
10. **Budget & tree-nut griddle trap (`KIT-DISH-07`):** Disabling the free companion pass accurately surfaces over-budget (`$88 > $80`, delta `-$8`), and shared walnut griddle (`shared_prep_allergens: ["tree_nuts"]`) returns **`BLOCKED`** under strict mode.

---

## 4. Ready for Next Phase
- **Next Phase:** **Sprint 2 · Phase 4 — Complete Peer Sites 1, 2 & 3 (Visual Upgrade + Deploy + Live HTTPS Conformance)**
- **Next Deliverables:**
  1. Upgrade **Peer 1 (`sites/mercer-museum/`)** to the approved Smithsonian limestone + 4 interactive vertical color-blocked banners UI (`ui.md`) with Light/Dark/System mode + `A+` Larger Text, redeploy to `https://clearroute-mercer-museum.pages.dev/`.
  2. Build **Peer 2 (`sites/linden-diner/`)** with the approved 1975 Retro NYC Diner UI (chrome frame, cherry-wood neon marquee, black pin-letter Allergen-Safe Board, forest-green booth card, shared-fryer menu, confirm-gated `reserve_accessible_booth`), deploy to `https://clearroute-linden-diner.pages.dev/`.
  3. Build **Peer 3 (`sites/mercer-transit/`)** with the approved NYC MTA black porcelain-enamel station signage + oxidized iron-teal railing + Singapore `EXIT B · LIFT` routing, deploy to `https://clearroute-mercer-transit.pages.dev/`.
  4. Verify `conformance/check_site.mjs` returns **`Result: PASS`** (0 warnings, 0 failures) on **all 3 live peer HTTPS URLs**!
