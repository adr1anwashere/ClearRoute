# ClearRoute · Mercer Heights

**An open, privacy-first Accessible & Allergy-Safe Outing Coordinator built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (MVP Profile 0.3).**

Built from real-world empathy for friends navigating **physical disabilities** (wheelchairs, crutches, step-free limits) and **severe or complex food allergies**, ClearRoute shows why the Open Agentic Web beats both centralized travel platforms and monolithic chatbots:

- **Your personal disability & allergy profile stays strictly in your browser** (zero server database, zero login, `0 bytes` of raw medical/personal notes sent to peer websites).
- **Code decides safety; a 4-agent browser network coordinates & explains.** Deterministic JavaScript tools enforce four strict verdicts (**`VERIFIED_SAFE`**, **`CAUTION`**, **`BLOCKED`**, and **`UNVERIFIED`**) — an LLM agent can *never* override a shared-fryer block or guess "safe" on a custom `"Other"` allergy/need.
- **4 genuinely independent HTTPS websites on separate origins** collaborate in the visitor's browser with explicit cross-origin consent cards, verifiable `record_id` provenance receipts, and confirmation dialogs before any simulated hold.
- **100% \$0 Stack:** Plain HTML, CSS, ES Modules, JSON, Cloudflare Pages free tier, and visitor-selected LLM providers (**1-click Connect with OpenRouter `:free`**, **Mozilla Otari `alibaba/qwen3.8-flash`**, or any OpenAI-compatible BYOK router).

---

## Live 4-Origin Open Agentic Web Ecosystem

All 4 sites are deployed on separate Cloudflare Pages HTTPS origins and pass Cognizant's official Stage 1 conformance checker (`conformance/check_site.mjs`) with **0 errors and 0 warnings**:

| Role | Website | Visual Identity | Live HTTPS URL | Network URL |
| :--- | :--- | :--- | :--- | :--- |
| **Main Hub** | **ClearRoute Hub** *(4 agents)* | *The New Yorker* & Vintage NYC Pocket Guide + `<safety-receipt>` | https://clearroute-hub.pages.dev/ | `https://clearroute-hub.pages.dev/clearroute_hub` |
| **Peer 1** | **Mercer Modern Museum** | Smithsonian limestone & 4 interactive vertical banners | https://clearroute-mercer-museum.pages.dev/ | `https://clearroute-mercer-museum.pages.dev/mercer_museum` |
| **Peer 2** | **Linden St. Diner (Est. 1975)** | 1970s Retro NYC Diner + black pin-letter Allergen-Safe Board | https://clearroute-linden-diner.pages.dev/ | `https://clearroute-linden-diner.pages.dev/linden_diner` |
| **Peer 3** | **Mercer Metro Access** | NYC MTA black enamel signage + Singapore `EXIT B · LIFT` routing | https://clearroute-mercer-transit.pages.dev/ | `https://clearroute-mercer-transit.pages.dev/mercer_transit` |

*(All Mercer Heights venues are 100% fictional New York–inspired landmarks so demo allergen and reservation records are never confused with real businesses.)*

---

## What Happens in the Signature Multi-Constraint Demo

Set your browser-local profile to **Power Wheelchair + Step-Free Only + Max 400m Roll + Severe Peanut & Sesame Allergies + Strict Shared Fryer + \$80 Budget (2 guests)** and ask ClearRoute to plan a Saturday afternoon outing (1:00–6:30 PM):

1. **Elevator Maintenance Trap Caught (`MUS-ELV-02`):** Mercer Modern Museum's Floor 2 South Gallery elevator closes at **16:00 Saturday** → ClearRoute schedules the Museum **first (13:30–15:30)** via the **East Step-Free Ramp (`MUS-ENT-01`, 108cm automatic doors)** and applies the **free companion pass (`MUS-PASS-03`, \$18 total)**.
2. **Hidden Shared-Fryer Trap Blocked (`KIT-DISH-02`):** Linden St. Diner's *Crispy Chickpea & Herb Bowl* contains no nuts or sesame in its recipe, **but** deterministic kitchen code flags `shared_fryer_allergens: ["sesame"]` → **`✕ BLOCKED`**. ClearRoute selects *Herb Roasted Salmon & Greens Plate* on **Dedicated Station A (`KIT-DISH-04`)** + confirms wide wheelchair corner tables (`KIT-ACC-01`, 74cm knee clearance).
3. **Subway Lift Outage & Rolling Distance Resolved (`TRN-ELV-409` → `TRN-M14-A`):** Subway Exit A lift `EL-409` is out of service and the direct roll is **680m** (over the 400m limit) → ClearRoute routes via the **15:45 M14-A Low-Floor Ramp Shuttle at `EXIT B · MERCER PLAZA`**, dropping the roll to **110m** (\$6 for 2).
4. **Custom `"Other"` Refusal-to-Guess Safeguard (`CUSTOM-GATE`):** Type an unusual allergy or disability like **`Mustard`** or **`Latex`** into **Other** → because no venue certifies it, deterministic code forces **`? UNVERIFIED`** and instructs direct confirmation instead of ever guessing "safe".
5. **Budget & Provenance Receipt:** Total = **\$70 / \$80** (\$18 Museum + \$6 Shuttle + \$46 Diner), displayed alongside a perforated **`<safety-receipt>`** citing every `record_id` and origin.

---

## Multi-Agent Architecture (`sites/clearroute-hub/clearroute_hub.hocon`)

ClearRoute Hub runs **4 specialized Neuro SAN agents** directly inside the visitor's browser:
1. **`outing_coordinator`** *(Frontman)* — Reads browser-local profile (`website_get_local_profile`), delegates to specialists/peers, synthesizes the cited itinerary, and handles confirm-gated local saving (`website_save_itinerary_plan`).
2. **`mobility_route_specialist`** — Queries `Mercer Modern Museum` and `Mercer Metro Access` after visitor consent.
3. **`allergen_safety_specialist`** — Queries `Linden St. Diner` for deterministic shared-fryer & cross-contamination audits.
4. **`tradeoff_plan_auditor`** — Runs deterministic `website_evaluate_saturday_plan` to guarantee exact budget math, schedule ordering, and caught-trap reconciliation.

---

## Reusable Open-Source Community Tools

We packaged two zero-dependency building blocks for other Open Agentic Web developers:

1. **`<safety-receipt>` Web Component** — [`packages/safety-receipt/safety-receipt.js`](./packages/safety-receipt/safety-receipt.js) ([Usage Guide](./packages/safety-receipt/README.md))
   - Drop-in Shadow DOM component rendering perforated provenance receipts, WCAG colorblind-safe 4-verdict tallies, clickable source citations, and privacy proofs in 2 lines of HTML/JS.
2. **Open Accessibility & Allergen Fact JSON Schema (v1)** — [`shared/schema/access-allergen-v1.schema.json`](./shared/schema/access-allergen-v1.schema.json)
   - Also published live with CORS at https://clearroute-hub.pages.dev/schema/access-allergen-v1.schema.json.

---

## Privacy & BYOK Model Disclosure

- Your Accessibility & Allergy Profile is stored strictly in your browser's `localStorage` — ClearRoute has **no backend server and no database**.
- When you connect an LLM provider in **⚙ AI model settings** (OpenRouter free tier, Hosted Otari, or your own key), your chat messages and the structured page/peer data the agents read are sent directly from your browser to **the LLM provider you chose**, using **your own credentials**.
- When testing with a personal key on any shared machine, select **Delete setup** under **Advanced settings (optional)** and close the tab when finished.
- When another Open Agentic Web site calls ClearRoute Hub via its action bridge, ClearRoute returns only public coordinator metadata and partner links — never a visitor's private browser profile.

---

## Local Development & Verification

Requires **Node.js 22+** and **Google Chrome / Chromium** (for headless conformance checks). Clone Cognizant's official toolkit into `reference/agentic-web/`:

```bash
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web.git reference/agentic-web
```

### 1. Run Deterministic Safety Engine Unit Tests (10 tests, zero dependencies)
```bash
node --test tests/safety-engine.test.mjs
```

### 2. Verify Compiled Networks (`--check`)
```bash
node reference/agentic-web/skills/agentify-website/scripts/build_network.mjs \
  sites/clearroute-hub/clearroute_hub.hocon --manifest sites/clearroute-hub/agent-manifest.json --check
```

### 3. Serve Locally with CORS Headers
```bash
node reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs sites/clearroute-hub --host localhost --port 8090
```

### 4. Run the Official Stage 1 Conformance Checker Against Live HTTPS
```bash
node reference/agentic-web/conformance/check_site.mjs https://clearroute-hub.pages.dev/
node reference/agentic-web/conformance/check_site.mjs https://clearroute-mercer-museum.pages.dev/
node reference/agentic-web/conformance/check_site.mjs https://clearroute-linden-diner.pages.dev/
node reference/agentic-web/conformance/check_site.mjs https://clearroute-mercer-transit.pages.dev/
```

---

## Repository Layout

```text
.
├── README.md                                  # Project overview & verification guide
├── LICENSE                                    # MIT License
├── agent.md                                   # Engineering & safety guardrails
├── blueprint.md                               # Architecture & 8-phase roadmap
├── ui.md                                      # Visual design system & 4-site specs
├── design/clearroute-ui-mockup.html           # Approved interactive high-fidelity UI mockup
├── development docs/                          # Per-phase engineering documentation (Phases 0–7)
├── shared/
│   ├── schema/access-allergen-v1.schema.json  # Open Accessibility & Allergen JSON Schema
│   ├── data/mercer-heights.js                 # Structured Mercer Heights datasets
│   ├── safety-engine.js                       # Deterministic 4-verdict safety engine
│   ├── theme.css & theme-controls.js          # Shared WCAG Light/Dark/System + A+ system
├── packages/safety-receipt/                   # Reusable <safety-receipt> Web Component
├── sites/
│   ├── clearroute-hub/                        # Origin 1: Main Hub (4 agents)
│   ├── mercer-museum/                         # Origin 2: Peer 1 (Smithsonian Museum)
│   ├── linden-diner/                          # Origin 3: Peer 2 (1975 Retro NYC Diner)
│   └── mercer-transit/                        # Origin 4: Peer 3 (NYC MTA + SG Transit)
└── tests/safety-engine.test.mjs               # Automated deterministic safety unit tests
```

## License

MIT License — see [LICENSE](./LICENSE). The bundled `runtime/` directory inside each site is Cognizant AI Lab's reference runtime from `cognizant-ai-labs/agentic-web` (see `runtime/LICENSE.txt`).
