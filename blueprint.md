# ClearRoute (Mercer Heights) — Product & Engineering Blueprint

> **Hackathon:** Open Agentic Web Challenge (Cognizant · MIT Media Lab Project NANDA · Mozilla Otari · AWS)
> **Deadline:** January 11, 2027 at 16:00 UTC (11:00 PM GMT+7)
> **Total Budget:** \$0 (Vanilla Web Stack · Cloudflare Pages Free Tier · OpenRouter Free Tier / BYOK)

---

## 1. Vision & Problem Statement

Planning a simple afternoon out with friends is broken for people living with **physical disabilities** (wheelchairs, crutches, mobility limits) and **severe or complex food allergies**:

- **Scattered, vague information:** A restaurant advertises *"allergen-friendly"* without disclosing a **shared fryer** or **shared prep surface**. A museum claims *"wheelchair accessible"* without mentioning that **the step-free entrance is on a side street** or **an elevator closes at 4:00 PM for maintenance**.
- **AI hallucinations are dangerous:** A generic chatbot guessing *"That dish looks nut-free!"* or *"The station has an elevator"* can ruin an outing or cause a medical emergency.
- **Privacy & platform lock-in:** People shouldn't have to hand their personal disability and allergy profile to a centralized corporate travel startup just to coordinate a museum visit, dinner, and a shuttle ride.

### The ClearRoute Solution
**ClearRoute** demonstrates why the **Open Agentic Web** is genuinely superior to both traditional websites and monolithic chatbots:
1. **Your disability & allergy profile stays strictly in your browser** (zero server database, zero login).
2. **Independent local websites publish their own verifiable, machine-readable facts & agents** (Museum, Kitchen, Transit—each hosted on its own HTTPS origin).
3. **Deterministic code decides safety; a browser-native multi-agent network negotiates schedules, tradeoffs, and routes**—with explicit consent cards before contacting any peer site, **Verifiable Provenance Receipts** citing exact record IDs, and human confirmation dialogs before holding any reservation.

---

## 2. Judge Alignment Matrix

| Judge | Core Focus | How ClearRoute Wins Them |
| :--- | :--- | :--- |
| **Babak Hodjat** *(CAIO, Cognizant)* | Bottom-up modular multi-agent networks, no walled gardens, governance boundaries | 4-agent Neuro SAN `.hocon` network coordinating across independent static websites; strict read/write/irreversible tool boundaries |
| **Ramesh Raskar** *(Prof. MIT · Project NANDA)* | Decentralized cross-origin discovery, trust boundaries, Internet of AI Agents | Real cross-origin `.pages.dev` peer sites with CORS, `links.json`, consent cards, and verifiable peer record IDs |
| **Risto Miikkulainen** *(Prof. UT Austin · Cognizant AI Lab)* | Multi-agent decision-making under conflicting constraints & uncertainty | Solves overlapping real-world conflicts (4 PM elevator outage + shared-fryer rejection + rolling distance + budget + rest breaks) and explains *why* Plan A beat Plan B |
| **Thomas "Toto" Bille** *(Snr. Eng, Mozilla.ai · Otari)* | Open-source craft, model agnosticism, Otari readiness, zero lock-in | Zero-warning `check_site.mjs` conformance, deterministic tools that run rock-solid on open-weight models (OpenRouter `:free` + Otari `alibaba/qwen3.8-flash`), clean open-source repo + honest Otari feedback |
| **Madisen Taylor** *(Director, AI Commons)* | Provenance, source attribution, human agency, real-world social good | First-class `<safety-receipt>` citing every source record ID, refusing to guess (`UNVERIFIED`) on custom "Other" needs, strict browser-local privacy, built from real empathy for disabled & allergic friends |

---

## 3. System Architecture

```text
                    ┌──────────────────────────────────────────────┐
                    │   VISITOR'S WEB BROWSER (Zero AI Backend)    │
                    │   • Private Accessibility & Allergy Profile  │
                    │     (Local Only — Never Sent to Peers)       │
                    │   • Visitor's Own LLM Key (OpenRouter Free / │
                    │     Mozilla Otari / Any OpenAI-Compatible)   │
                    └──────────────────────┬───────────────────────┘
                                           │
                                           ▼
        ┌────────────────────────────────────────────────────────────────────┐
        │  ORIGIN 1: ClearRoute Hub  (clearroute-hub.pages.dev)              │
        │  • Light / Dark / System WCAG Accessible UI                        │
        │  • Zero-Key Instant Explorer + Interactive Itinerary Timeline      │
        │  • Multi-Agent Network (.hocon -> .network.json):                  │
        │      1. outing_coordinator (Frontman)                              │
        │      2. mobility_route_specialist                                  │
        │      3. allergen_safety_specialist                                 │
        │      4. tradeoff_plan_auditor                                      │
        │  • Reusable <safety-receipt> Provenance & Confirmation Component   │
        └─────────────┬─────────────────────┬─────────────────────┬──────────┘
                      │ Consent Card        │ Consent Card        │ Consent Card
                      │ + CORS Bridge       │ + CORS Bridge       │ + CORS Bridge
                      ▼                     ▼                     ▼
      ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐
      │ ORIGIN 2 (Peer 1)     │ │ ORIGIN 3 (Peer 2)     │ │ ORIGIN 4 (Peer 3)     │
      │ Mercer Modern Museum  │ │ Linden St. Diner      │ │ Mercer Metro Access   │
      │ clearroute-mercer-    │ │ clearroute-linden-    │ │ clearroute-mercer-    │
      │ museum.pages.dev      │ │ diner.pages.dev       │ │ transit.pages.dev     │
      │                       │ │                       │ │                       │
      │ • Physical access map │ │ • Full allergen &     │ │ • Low-floor shuttle   │
      │ • Elevator schedule   │ │   shared-fryer matrix │ │   timetable           │
      │ • Quiet room & doors  │ │ • Accessible booths   │ │ • Elevator outages    │
      │ • Companion pass rule │ │ • Restroom door width │ │ • Step-free distances │
      │ • Action: hold_entry  │ │ • Action: hold_table  │ │ • Action: plan_hop    │
      └───────────────────────┘ └───────────────────────┘ └───────────────────────┘
```

### Technical Stack (\$0 Total)
- **Frontend:** Vanilla HTML5, Modern CSS (CSS variables for Light / Dark / System mode), Vanilla JavaScript ES Modules, JSON.
- **Agent Runtime & Build Tools:** Official Cognizant `runtime/`, `build_network.mjs`, `check_partner.mjs`, `serve_site.mjs`, and `conformance/check_site.mjs` (Node.js 22+ locally).
- **Hosting:** **Cloudflare Pages** (\$0 free tier) — 4 separate projects/origins (`*.pages.dev`), automatic HTTPS, explicit `_headers` CORS rules.
- **AI Providers:** **OpenRouter Free Tier** (`google/gemma-4-31b-it:free` via 1-click *Connect with OpenRouter*) + **Mozilla Otari** (`alibaba/qwen3.8-flash` via 1-click *Connect with Otari*) + any BYOK OpenAI-compatible router.

---

## 4. Safety Engine & Real-World Mercer Heights Scenarios

### 4.1 Deterministic Four-Verdict Safety Engine (`shared/safety-engine.js`)
Every check returns structured JSON containing `{ verdict, record_id, source_origin, verified_at, reasons, required_precautions }`:

| Verdict | Meaning | Example |
| :--- | :--- | :--- |
| **`VERIFIED_SAFE`** | All active profile constraints explicitly verified by venue data | Dedicated nut/sesame-free prep surface + 96cm step-free restroom door (`KIT-DISH-04`, `KIT-ACC-01`) |
| **`CAUTION`** | Usable with a concrete operational requirement | Must use **East Ramp Entrance** on Mercer Ave; **South Gallery Elevator closes at 4:00 PM** (`MUS-ELV-02`) |
| **`BLOCKED`** | Fails a hard mobility or cross-contamination rule (LLM cannot override) | Dish lists *"no peanuts"* in title, **but** `shared_fryer_allergens` includes `sesame` (`KIT-DISH-02`) |
| **`UNVERIFIED`** | User entered a custom **"Other"** allergy/disability (e.g., *mustard*, *lupin*, *chemical sensitivity*) not certified in venue records | Engine refuses to guess "safe" and flags *"Unverified for mustard — confirm directly with venue before visiting"* |

### 4.2 Signature Multi-Constraint Demo Scenario (What Judges Watch Live)
**User Profile (stored locally in browser):**
- Mobility: Power wheelchair · Step-free only · Accessible restroom required · Max 400m roll between stops
- Allergies: Severe **Peanut** & **Sesame** allergy · Strict **no shared fryer / shared prep surface**
- Custom "Other" (optional toggle in demo): e.g., **Mustard** (to demonstrate the `UNVERIFIED` refusal-to-guess safeguard!)
- Constraints: Budget **\$80 total** for 2 people · Relaxed Saturday afternoon (1:00 PM – 6:30 PM)

**Traps Our Multi-Agent Network Automatically Catches & Resolves:**
1. **Elevator Maintenance Trap (Peer 1 — Museum):** South Gallery elevator closes at **4:00 PM** → Coordinator schedules **Museum FIRST (1:30–3:30 PM)** via the **East Step-Free Ramp Entrance**, applying the **free companion ticket** (\$18 total instead of \$36).
2. **Hidden Cross-Contamination Trap (Peer 2 — Kitchen):** Rejects the Crispy Chickpea Bowl (*"nut-free"* title, but deterministic code flags `shared_fryer: ["sesame"]` → **`BLOCKED`**). Selects the Herb Roasted Salmon Plate (`dedicated_prep_surface: true`, zero peanut/sesame contact → **`VERIFIED_SAFE`**) + confirms wide wheelchair booth & step-free restroom.
3. **Rolling Distance Trap (Peer 3 — Transit):** Walking/rolling from Museum to Kitchen is **680m** (exceeds 400m limit!) → Mobility Specialist slots in the **3:45 PM M14-Access Low-Floor Ramp Shuttle** (verified ramp operational), dropping total roll distance to **110m**.
4. **Budget & Tradeoff Audit:** Total = \$18 Museum (companion free) + \$6 Shuttle + \$46 Dinner = **\$70 ≤ \$80**, done by 6:00 PM with a 15-minute quiet-room rest break built in.
5. **Provenance Receipt + Confirm Gate:** `<safety-receipt>` renders every cited `record_id`, shows *"Raw profile stayed in browser"*, and opens explicit confirmation modals before holding the museum entry or accessible table.

---

## 5. Bonus Reusable Community Component (`packages/safety-receipt/`)

To maximize **Potential Impact** and directly honor the open-web ethos:
- **`<safety-receipt>` Web Component** (single-file, zero-dependency custom element): Any Open Agentic Web site can drop in `<script type="module" src="safety-receipt.js"></script>` and feed it a JSON provenance bundle to render:
  - Source origin + `record_id` citations
  - 4-state safety badges (`VERIFIED_SAFE` / `CAUTION` / `BLOCKED` / `UNVERIFIED`)
  - Local-privacy boundary summary (what personal data was *not* shared)
- **Open Accessibility & Allergen Fact JSON Schema** (`shared/schema/access-allergen-v1.schema.json`): Clean documented schema so real restaurants, museums, and transit agencies can publish machine-readable safety data.

---

## 6. Explicit Development Phases (3 Vertical Sprints · 8 Explicit Phases · Dec 27 – Jan 11)

We structure execution into **3 shippable Vertical Sprints** broken down into **8 explicit, traceable phases**—front-loading all scary technical risks (HTTPS, CORS, cross-origin consent, OpenRouter, `check_site.mjs`) into Sprint 1 so we have a live, passing build by **Day 3**.

---

### SPRINT 1 — The Live "Steel Thread" *(Days 1–3 · Dec 27–29)*
> **Sprint Goal:** Kill 100% of technical risk upfront. By the end of Sprint 1, we have 2 real HTTPS websites talking across origins on Cloudflare Pages and passing the judges' official conformance check.

#### Phase 0 — Environment, Toolkit & Spec Verification *(Day 1 · Dec 27)*
- **Tasks:**
  1. Verify local Node.js (v22+) and Chrome/Chromium installation.
  2. Clone `cognizant-ai-labs/agentic-web` into `reference/agentic-web/`.
  3. Run one official starter example locally via `serve_site.mjs` and run `conformance/check_site.mjs --local-site` to verify our local judging test harness works out of the box.
  4. Initialize our project folder structure (`sites/`, `shared/`, `packages/`, `tests/`) and Git repo.
- **Exit Gate:** `conformance/check_site.mjs` runs cleanly on this Mac and reports `Result: PASS` on Cognizant's reference example.

#### Phase 1 — Minimal Steel Thread (Hub + Peer 1 Locally) *(Day 2 · Dec 28)*
- **Tasks:**
  1. Copy Cognizant's official `runtime/` into `sites/clearroute-hub/` and `sites/mercer-museum/`.
  2. Build a minimal `mercer-museum` peer with 1 deterministic read action (`check_museum_access`) and 1 confirm-gated write action (`hold_timed_entry`).
  3. Build a minimal `clearroute-hub` with a basic Coordinator `.hocon` calling `mercer-museum` via `links.json` + `allowed_peers`.
  4. Compile both with `build_network.mjs`, serve on 2 distinct local ports with `serve_site.mjs`, verify with `check_partner.mjs` and `check_site.mjs --local-site`.
- **Exit Gate:** Local cross-origin consent card fires between Hub and Museum Peer, and both pass local conformance.

#### Phase 2 — Live Cloudflare Pages HTTPS & OpenRouter Proof *(Day 3 · Dec 29)*
- **Tasks:**
  1. Add Cloudflare Pages `_headers` files (proper CORS `Access-Control-Allow-Origin: *` on public agent files) to both sites.
  2. Deploy `clearroute-hub` and `mercer-museum` to **2 separate Cloudflare Pages projects** (`*.pages.dev` HTTPS).
  3. Update `links.json` / `allowed_peers` to the live HTTPS URLs and rebuild manifests.
  4. Test **1-click Connect with OpenRouter** (`google/gemma-4-31b-it:free`) live in Chrome across both HTTPS origins.
  5. Run the exact judges' script against both live URLs: `node reference/agentic-web/conformance/check_site.mjs https://<site>.pages.dev/`.
- **Exit Gate:** Live HTTPS cross-origin agent call succeeds on OpenRouter free tier **AND** both live sites score `Result: PASS` on `check_site.mjs`.

---

### SPRINT 2 — Full Product, Safety Engine & Multi-Agent Brain *(Days 4–10 · Dec 30 – Jan 5)*
> **Sprint Goal:** With live plumbing 100% proven, pour all focus into the real-world safety engine, realistic Mercer Heights peer ecosystem, multi-agent tradeoff reasoning, and polished accessible design.

#### Phase 3 — Safety Schema, Mercer Heights Datasets & Deterministic Engine *(Days 4–5 · Dec 30–31)*
- **Tasks:**
  1. Author `shared/schema/access-allergen-v1.schema.json`.
  2. Author realistic, nuanced NYC-inspired structured datasets for **Mercer Modern Museum**, **Linden St. Diner**, and **Mercer Metro Access**—including the signature conflict traps (4 PM elevator maintenance, shared sesame fryer, 680m vs. 110m shuttle roll, free companion ticket, narrow restroom warnings).
  3. Implement `shared/safety-engine.js` supporting:
     - Mobility presets (wheelchair, crutches, step-free, max rolling distance, accessible restroom)
     - Severe allergies + strict cross-contamination (`shared_fryer`, `shared_prep_surface`)
     - Custom **"Other"** input → strict **`UNVERIFIED`** refusal-to-guess logic
     - Record ID provenance tracking
  4. Write automated unit tests in `tests/safety-engine.test.mjs` covering every trap and edge case.
- **Exit Gate:** `node --test tests/*.test.mjs` passes 100% of safety & edge-case tests.

#### Phase 4 — Complete Peer Sites 1, 2 & 3 *(Days 6–7 · Jan 1–2)*
- **Tasks:**
  1. **Upgrade Peer 1 (`mercer-museum`):** Smithsonian-inspired limestone & vertical color-blocked banner UI (`ui.md`), Light/Dark/System support, full accessibility table, deterministic `site-actions.js`, and confirm-gated timed-entry hold modal.
  2. **Build Peer 2 (`linden-diner`):** 1975 Retro NYC American Diner UI (`ui.md`: chrome trim, cherry-wood neon marquee, black pin-letter Allergen-Safe Board, forest-green booth card), deterministic allergen + shared-fryer checker, and confirm-gated accessible booth reservation modal.
  3. Deploy `linden-diner` to Cloudflare Pages Origin #3 and verify `check_site.mjs PASS`.
  4. **Build Peer 3 (`mercer-transit`):** NYC MTA black porcelain-enamel station signage + Singapore Exit-Lift clarity (`ui.md`), elevator outage alerts, low-floor ramp shuttle timetable, step-free rolling distance calculator; deploy to Cloudflare Pages Origin #4, and verify `check_site.mjs PASS`.
- **Exit Gate:** All 3 independent peer sites look like real local Mercer Heights websites, work standalone, and return `Result: PASS` on live HTTPS.

#### Phase 5 — Flagship ClearRoute Hub, Multi-Agent Network & `<safety-receipt>` *(Days 8–10 · Jan 3–5)*
- **Tasks:**
  1. **Build the Reusable `<safety-receipt>` Web Component** (`packages/safety-receipt/safety-receipt.js`) with clean source citations, 4-state badges, and local-privacy proof.
  2. **Author the 4-Agent `.hocon` Network** in `sites/clearroute-hub/`:
     - `outing_coordinator` (frontman + local profile bridge)
     - `mobility_route_specialist` (delegates to Museum + Transit peers)
     - `allergen_safety_specialist` (delegates to Kitchen peer)
     - `tradeoff_plan_auditor` (reconciles schedule order, rolling distance, rest breaks, and budget; explains tradeoffs clearly)
  3. **Build the Flagship Accessible UI (`sites/clearroute-hub/`):**
     - *The New Yorker* & Vintage NYC Pocket City Guide aesthetic (`ui.md`) with **Light / Dark / System** toggle + `A+` Larger Text (`shared/theme.css`)
     - Full WCAG keyboard navigation, ARIA live regions, focus rings
     - Browser-local **Accessibility & Allergy Profile Drawer** (presets + custom **"Other"** inputs + clear *"Stored locally in your browser"* badge)
     - **Zero-Key Instant Explorer** (visitors can toggle constraints & inspect verified safety badges immediately before connecting an AI key)
     - 1-click **Sample Scenario Prompts** (so judges can test the full multi-constraint demo in one click!)
     - Visual **Itinerary Timeline** + live `<safety-receipt>` Provenance drawer + `data-agent-check` attributes
  4. Wire all 3 live peer origins in `links.json` / `allowed_peers`, rebuild, deploy to Cloudflare Pages Origin #1, and verify full end-to-end cross-origin flow.
- **Exit Gate:** One natural-language request in ClearRoute triggers real consent cards across all 3 live peer origins, catches all 3 traps (elevator, shared fryer, rolling distance), renders cited `<safety-receipt>` cards, and passes `check_site.mjs`.

---

### SPRINT 3 — Hardening, Community Package & Demo Ship *(Days 11–15 · Jan 6–10; Jan 11 = Buffer)*
> **Sprint Goal:** Bulletproof conformance, test open-weight models, package the open-source community drop-in, and deliver an unforgettable < 2-minute video & Devpost submission 24 hours early.

#### Phase 6 — Conformance Audit, Open-Model Stress Test & Open-Source Packaging *(Days 11–12 · Jan 6–7)*
- **Tasks:**
  1. Stress-test all demo scenarios (including custom "Other" → `UNVERIFIED` edge case) on **OpenRouter Free Tier (`google/gemma-4-31b-it:free`)** and verify clean compatibility with **Mozilla Otari (`alibaba/qwen3.8-flash`)**. Tighten `.hocon` prompts if any tool call flakes.
  2. Run `conformance/check_site.mjs` across all 4 live Cloudflare Pages HTTPS URLs — fix every single warning until all 4 report clean `Result: PASS`.
  3. Audit WCAG contrast (both Light & Dark modes), keyboard-only navigation, mobile responsiveness, and zero unexpected console errors.
  4. Write crisp open-source documentation: root `README.md`, `packages/safety-receipt/README.md` (2-line install guide for other developers), and open a PR adding ClearRoute to `cognizant-ai-labs/agentic-web`'s `docs/agentic_websites.md`.
- **Exit Gate:** All 4 live HTTPS URLs pass `check_site.mjs` with zero warnings, clean public GitHub repo, and PR opened.

#### Phase 7 — Demo Video, Screenshots & Devpost Submission *(Days 13–15 · Jan 8–10; Jan 11 = Safety Buffer)*
- **Tasks:**
  1. Capture crisp screenshots (Light & Dark modes, Profile Drawer, Cross-Origin Consent Card, Caught Traps, `<safety-receipt>` Provenance Panel, Confirmation Modal).
  2. Record & upload the **< 2-minute human-narrated YouTube demo** (no AI voiceover, no copyrighted music/trademarks):
     - `0:00–0:15` — Personal human hook (why outings are still broken for friends with disabilities & severe allergies)
     - `0:15–1:15` — Live browser walkthrough (set local profile + custom "Other" → ask Saturday plan → consent cards across live peer origins → agents catch 4 PM elevator + shared sesame fryer + shuttle roll distance → inspect `<safety-receipt>` → confirm reservation)
     - `1:15–1:40` — Open architecture peek (`agent-manifest.json`, multi-agent `.hocon`, browser-only privacy, \$0 OpenRouter/Otari BYOK, reusable `<safety-receipt>` component)
     - `1:40–1:52` — Vision & social impact close.
  3. Complete Devpost submission form (live URL, compelling human-written project story, GitHub repo + `<safety-receipt>` community tool link, screenshots, public YouTube link, and Otari email/feedback if used).
  4. **Submit by Jan 10, 2027** — keeping **Jan 11** completely free as an emergency buffer.
- **Exit Gate:** Confirmed Devpost submission live, YouTube link verified public, and all 4 Cloudflare Pages URLs verified online.

---

## 7. Final Pre-Submission Checklist

- [ ] All 4 Cloudflare Pages HTTPS URLs live and passing `conformance/check_site.mjs` (`Result: PASS`)
- [ ] Cross-origin consent cards & confirm-gated write dialogs verified in a clean incognito Chrome window
- [ ] Deterministic safety engine blocks shared-fryer traps, catches elevator maintenance windows, and returns `UNVERIFIED` (never guesses) on unknown custom "Other" inputs
- [ ] Light / Dark / System mode works cleanly with high WCAG contrast
- [ ] Zero-key instant explorer works immediately on page load
- [ ] `<safety-receipt>` reusable Web Component + JSON Schema documented in public open-source GitHub repo
- [ ] PR submitted to `cognizant-ai-labs/agentic-web/docs/agentic_websites.md`
- [ ] Public YouTube demo video (< 2:00, human voice, live browser footage, zero copyrighted assets)
- [ ] Devpost submission completed 24 hours before **Jan 11, 2027 @ 16:00 UTC**
