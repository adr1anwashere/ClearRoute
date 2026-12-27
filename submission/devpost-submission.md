# ClearRoute (Mercer Heights) — Devpost Submission Kit

Use the sections below directly in your Devpost submission form before **January 11, 2027 @ 16:00 UTC (11:00 PM GMT+7)**.

---

## 1. Basic Form Fields

- **Project Title:** `ClearRoute (Mercer Heights)`
- **Tagline (Short Pitch):** `Privacy-first, browser-native multi-agent outing coordinator for people with physical disabilities and severe food allergies—across 4 independent Open Agentic Web sites.`
- **Public Open Agentic Website URL (Required):** `https://clearroute-hub.pages.dev/`
- **GitHub Repository URL:** `https://github.com/adr1anwashere/ClearRoute`
- **Additional Live Peer Site URLs (mention in description):**
  - Peer 1 (Museum): `https://clearroute-mercer-museum.pages.dev/`
  - Peer 2 (Retro Diner): `https://clearroute-linden-diner.pages.dev/`
  - Peer 3 (NYC Transit): `https://clearroute-mercer-transit.pages.dev/`
  - Published Open Safety Schema: `https://clearroute-hub.pages.dev/schema/access-allergen-v1.schema.json`
- **Built With (Tags):** `html`, `css`, `javascript`, `json-schema`, `web-components`, `neuro-san`, `open-agentic-web`, `cloudflare-pages`, `openrouter`, `mozilla-otari`

---

## 2. Project Story (Copy-Paste Into Devpost Description)

### Inspiration
I built **ClearRoute** for friends who live with physical disabilities and severe, complex food allergies. Even today, planning one simple afternoon out is surprisingly fragile:
- A restaurant advertises *"allergen-friendly"* without mentioning a **shared fryer** or **shared griddle**.
- A museum claims *"wheelchair accessible"* without telling you the **step-free ramp is on a side street** or **the Floor 2 elevator closes at 4:00 PM for maintenance**.
- A subway station has an out-of-service lift while a direct sidewalk roll is too far.

Monolithic AI chatbots guess at these details (which can ruin an outing or put someone in the ER), and centralized travel platforms expect people to hand over sensitive medical and disability profiles. The **Open Agentic Web** offered a genuinely better architecture: keep the user's profile strictly in their browser, and let independent local websites publish their own honest, verifiable records and agents.

### What It Does
**ClearRoute** is a 4-origin Open Agentic Web ecosystem set in **Mercer Heights** (a fictional New York–inspired neighborhood):

1. **ClearRoute Hub** (`https://clearroute-hub.pages.dev/`) — Styled after *The New Yorker* and vintage NYC pocket city guides (with **Light / Dark / System** mode and **`A+` Larger Text**). Visitors set a **browser-local Private Profile** (wheelchair/crutches/step-free presets, max rolling distance, severe allergies, strict shared-fryer toggle, budget, companion pass, plus a **custom `"Other"` input** for lesser-known disabilities or allergies). Zero bytes of raw personal notes ever leave the browser.
2. **Mercer Modern Museum** (`https://clearroute-mercer-museum.pages.dev/`) — Smithsonian-inspired limestone & vertical banner site publishing verified entrance (`MUS-ENT-01`), Saturday 16:00 elevator cutoff (`MUS-ELV-02`), free companion pass (`MUS-PASS-03`), and Quiet Room 1B (`MUS-SEN-04`) records plus a confirm-gated timed-entry hold.
3. **Linden St. Diner (Est. 1975)** (`https://clearroute-linden-diner.pages.dev/`) — 1970s retro NYC diner featuring a black pin-letter Allergen-Safe Board, forest-green accessible corner booth specs (`KIT-ACC-01`), and an honest **Kitchen & Fryer Transparency Matrix** (`KIT-DISH-02` flags shared Fryer #2 with sesame vs. `KIT-DISH-04`/`05` on Dedicated Station A) plus confirm-gated booth holds.
4. **Mercer Metro Access** (`https://clearroute-mercer-transit.pages.dev/`) — Classic NYC subway black-enamel signage paired with Singapore-style clear Exit-to-Lift badges (`EXIT B · MERCER PLAZA` M14-A low-floor ramp shuttle `TRN-M14-A` vs. `EXIT A` out-of-service lift `TRN-ELV-409`).

**The Signature Multi-Constraint Flow:**
- **Code decides safety; a 4-agent browser network coordinates & explains.** Deterministic JavaScript enforces four strict verdicts: **`VERIFIED_SAFE`**, **`CAUTION`**, **`BLOCKED`**, and **`UNVERIFIED`**.
- **Zero-Key Instant Explorer:** Visitors can immediately toggle constraints and test traps (including typing custom allergies like `Mustard` into **Other** to see the engine refuse to guess and flag **`? UNVERIFIED`**) even before connecting an AI key.
- **4-Agent Cross-Origin Collaboration:** Connecting OpenRouter (`:free`), Hosted Otari (`alibaba/qwen3.8-flash`), or any BYOK router launches `outing_coordinator`, `mobility_route_specialist`, `allergen_safety_specialist`, and `tradeoff_plan_auditor` inside the browser—popping up explicit cross-origin consent cards before contacting peer sites, catching all 3 traps, hitting the \$70 / \$80 budget, and displaying every cited `record_id` inside a perforated **`<safety-receipt>`** provenance stub.

### How We Built It
- **100% \$0, Zero-Server Static Architecture:** Plain HTML5, Vanilla CSS (custom properties for WCAG AA/AAA Light/Dark/System contrast, zero external CSS CDN dependencies), Vanilla ES Modules, JSON, and Cognizant AI Lab's reference Open Agentic Web browser runtime (`MVP Profile 0.3`).
- **Declarative Multi-Agent Graphs:** Authored in Neuro SAN `.hocon` and compiled with `build_network.mjs` (**0 errors, 0 warnings** across all 4 sites).
- **Multi-Origin HTTPS & CORS:** Deployed as 4 separate Cloudflare Pages projects (`*.pages.dev`) with explicit `_headers` CORS rules on all public agent manifests, network JSONs, `.well-known` discovery files, and our public JSON Schema, plus strict CSP on `runtime/sandbox-worker.js`.
- **Automated Verification:** 10 deterministic unit tests (`node --test tests/safety-engine.test.mjs`), `check_partner.mjs` verified **`OK`** across all 3 live peer bridges, and **all 4 live HTTPS URLs pass `conformance/check_site.mjs` with 0 errors and 0 warnings (`Result: PASS`)**.

### Reusable Open-Source Tools Shared With the Community (Potential Impact)
To help any Open Agentic Web site publish trustworthy provenance and accessibility data, we extracted and documented two zero-dependency open-source building blocks inside our MIT-licensed repository:
1. **`<safety-receipt>` Shadow DOM Web Component** (`https://github.com/adr1anwashere/ClearRoute/tree/main/packages/safety-receipt`) — A single-file, zero-dependency custom element any developer can drop in with 2 lines of HTML/JS to render perforated provenance receipts, colorblind-safe 4-verdict tallies, clickable HTTPS origin citations, and browser-local privacy guarantees.
2. **Open Accessibility & Allergen Fact JSON Schema (v1)** (`https://clearroute-hub.pages.dev/schema/access-allergen-v1.schema.json`) — A Draft 2020-12 schema for machine-readable `physical_access`, `kitchen_dish` (including `shared_fryer_allergens` and `shared_prep_allergens`), `transit_hop`, and `elevator_alert` records.

### Challenges We Ran Into
- **Preventing LLM Safety Hallucinations on Smaller Open Models:** Relying on prompts alone for shared-fryer cross-contamination or budget math is brittle on smaller open-weight models. Separating truth into a unit-tested deterministic JS engine (`shared/safety-engine.js`) exposed via grounded `website_*` actions made safety verdicts 100% consistent regardless of model choice.
- **Cross-Origin Bridges & Dark-Mode Runtime Contrast:** Deploying 4 genuine separate HTTPS origins early (Day 1 Steel Thread) caught a dark-mode contrast issue inside `#agent-app` headers and verified Cloudflare Pages `_headers` CORS + clean-URL redirects before building full features.
- **Free-Tier Rate Limits During Live Testing:** Peak-hour `HTTP 429` limits on OpenRouter's default `:free` model reinforced why model-agnosticism and clean BYOK switching (`nvidia/nemotron-3.5-lightning:free`, `z-ai/glm-5.3:free`, Hosted Otari `alibaba/qwen3.8-flash`) are essential on an open agentic web.

### What's Next
- Onboarding real community-maintained neighborhood accessibility registries (e.g., live municipal transit elevator feeds via read-only MCP).
- Expanding `<safety-receipt>` with cryptographic manifest signature verification (interoperating with NANDA Index / Web Crypto signing).
- Publishing `<safety-receipt>` as a standalone package so any restaurant, museum, or civic agency can publish verifiable accessibility and allergen records in minutes.

---

## 3. Optional Mozilla Otari Field (Only Fill If You Tested With an Otari Account)
- If you did **not** use a Mozilla Otari account during development, you can leave the Otari-specific email/feedback fields blank (the form states *"If your project uses Mozilla Otari"*).
- If you *do* claim/test with an Otari account before submitting, provide your Otari email and an honest, constructive 1–2 sentence observation (for example, noting how helpful `Connect with Otari` OAuth is for static sites while wishing the settings panel exposed an optional `max_tokens` override for models that reject default window requests).

---

## 4. Screenshots Ready to Upload (`submission/screenshots/`)
All 5 crisp `1440×900` screenshots captured directly from your live HTTPS Cloudflare Pages URLs:
1. `01-clearroute-hub-light.png` — Flagship ClearRoute Hub (*Archival Press* Light Mode showing Masthead, Private Profile `LOCAL · 0B`, Editor's Safety Notes, Curated Itinerary, and perforated `<safety-receipt>`)
2. `02-clearroute-hub-dark.png` — Flagship ClearRoute Hub (*Late-Night Reading Room* Dark Mode)
3. `03-mercer-museum.png` — Peer 1: Mercer Modern Museum (Smithsonian limestone + 4 vertical color-blocked banners)
4. `04-linden-diner.png` — Peer 2: Linden St. Diner (1975 Retro NYC Diner neon marquee, black pin-letter Allergen-Safe Board, live fryer filter)
5. `05-mercer-transit.png` — Peer 3: Mercer Metro Access (NYC MTA black-enamel signage + oxidized iron-teal railing + Singapore `EXIT B · LIFT` routing)
*(Optional bonus shot to take manually while recording: 1 screenshot of the live cross-origin Consent Card popping up in Chrome!)*
