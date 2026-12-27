# Development Documentation — Phase 0 (Environment, Toolkit & Spec Verification)

> **Sprint:** Sprint 1 — The Live "Steel Thread"
> **Phase:** Phase 0 — Environment, Toolkit & Spec Verification
> **Date Completed:** December 27, 2026
> **Status:** ✅ COMPLETE (Exit Gate Passed)

---

## 1. Objective
Verify the local macOS development environment (Node.js 22+, Git, Google Chrome), clone Cognizant AI Lab's official `agentic-web` starter toolkit and automated conformance checker, initialize our ClearRoute workspace & Git repository, and confirm that the judges' official Stage 1 conformance checker (`conformance/check_site.mjs`) executes and passes cleanly on this machine before writing any application code.

---

## 2. Environment & Toolchain Verification

| Tool | Required | Verified Local Version / Path | Status |
| :--- | :--- | :--- | :--- |
| **Node.js** | `>= 22.0.0` | `v26.12.1` | ✅ Pass |
| **Git** | Any modern | `git version 2.54.0 (Apple Git-157)` | ✅ Pass |
| **Google Chrome** | `>= 120` | `Google Chrome 159.0.8154.113` (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) | ✅ Pass |

---

## 3. Official Reference Toolkit Cloned

- **Repository:** `https://github.com/cognizant-ai-labs/agentic-web.git`
- **Local Path:** `reference/agentic-web/` *(excluded from our Git repo via `.gitignore` so our repository stays clean and lightweight)*
- **Pinned Commit SHA:** `a5efcf5` (`Merge pull request #435 from NGrey9/patch-1`)
- **Key Verified Tools Inside Toolkit:**
  - `reference/agentic-web/skills/agentify-website/runtime/` — Official Open Agentic Web browser runtime (supports `website_*` actions, cross-origin consent cards, action bridges, 1-click *Connect with OpenRouter* & *Connect with Otari*)
  - `reference/agentic-web/skills/agentify-website/scripts/build_network.mjs` — Compiles `.hocon` + `agent-manifest.json` → `.network.json`, `agent-mcp.json`, `.well-known/*`, and `bridge/*`
  - `reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs` — Local CORS-enabled HTTP dev server
  - `reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs` — Cross-origin partner validator
  - `reference/agentic-web/conformance/check_site.mjs` — Exact Stage 1 automated file + headless Chrome conformance checker used by hackathon judges

---

## 4. Workspace Structure & Repository Setup

Initialized local Git repository (`git init -b main`) and created the full project directory layout:

```text
.
├── .gitignore                        # Ignores reference/, node_modules/, .env*, secrets, .DS_Store
├── agent.md                          # Engineering guardrails, safety rules & phase doc requirement
├── blueprint.md                      # Architecture, judge alignment & 8-phase roadmap
├── ui.md                             # Complete 4-site visual design system & WCAG rules
├── design/
│   └── clearroute-ui-mockup.html     # Approved interactive high-fidelity UI mockup
├── development docs/
│   └── documentation_phase_0.md      # This Phase 0 report
├── reference/
│   └── agentic-web/                  # Cloned Cognizant toolkit (gitignored)
├── shared/
│   └── schema/                       # Ready for Phase 3 Accessibility & Allergen Fact JSON Schema
├── packages/
│   └── safety-receipt/               # Ready for Phase 5 reusable <safety-receipt> Web Component
├── sites/
│   ├── clearroute-hub/               # Origin 1: ClearRoute Hub (NYC Editorial Pocket Guide)
│   ├── mercer-museum/                # Origin 2: Peer 1 (Smithsonian-inspired Museum)
│   ├── linden-diner/                 # Origin 3: Peer 2 (1975 Retro NYC Diner)
│   └── mercer-transit/               # Origin 4: Peer 3 (NYC MTA + Singapore Exit-Lift Transit)
└── tests/                            # Ready for Phase 3 safety-engine unit tests
```

---

## 5. Exit Gate Verification — Official Conformance Harness

Ran Cognizant's official starter example (`reference/agentic-web/examples/marrow_point_pizza_agentified`) on `http://127.0.0.1:8089/` via `serve_site.mjs` and executed the official conformance suite:

```bash
node reference/agentic-web/conformance/check_site.mjs http://127.0.0.1:8089/ --local-site
```

### Verification Results (Duration: 17s)
- **Published File Checks:**
  - `S1 site.url`: **PASS** (`agent-manifest.json` discovered)
  - `S2 site.https`: **WARN** (expected on local loopback HTTP; will be **PASS** on live Cloudflare Pages HTTPS in Phase 2)
  - `M1–M5` (`manifest.read`, `manifest.cors`, `manifest.networks`, `manifest.router`, `manifest.peer_policy`): **ALL PASS**
  - `L1` (`links.read`): **PASS**
  - `N1–N12` (`network.read`, `network.cors`, `network.parse`, `network.data_only`, `network.agents`, `network.front_agent`, `network.model`, `network.references`, `network.peers`, `network.grounded`, `network.private_context`, `network.coded_tools`): **ALL PASS**
  - `F1 files.secrets`: **PASS** (zero leaked keys)
  - `R1 runtime.reference`: **PASS**
- **Headless Chrome Page Checks (`Chrome/159.0.8154.113`):**
  - `P1 page.runs`: **PASS** (executed 9 scripted model turns + tool calls end-to-end)
  - `P2 page.model`: **INFO** (skipped real API call because `CONFORMANCE_OTARI_API_KEY` was unset — expected for local harness test)
  - `P3 page.grounded`: **PASS** (grounded `website_*` site action called & returned state)
  - `P4 page.asks`: **PASS** (irreversible write opened confirmation dialog; pressing Escape cancelled cleanly without executing)
  - `P5 page.partner`: **PASS** (partner call opened consent card; pressing Decline sent nothing to partner origin)
  - `P6 page.key`: **PASS** (visitor key went exclusively to model router)
- **Final Verdict:** **`Result: PASS. The files and the page meet the Stage 1 criteria.`**

---

## 6. Key Technical Insights Gathered for Phase 1

1. **Multi-Agent Spec Bonus (`N5`):** The checker noted `§6 asks for a two-agent network; Stage 1 accepts one.` Our planned 4-agent ClearRoute Hub graph (`outing_coordinator`, `mobility_route_specialist`, `allergen_safety_specialist`, `tradeoff_plan_auditor`) exceeds even §6's multi-agent requirement.
2. **Router Strategy (`M4` & `P2`):** Keeping `https://api.otari.ai/api/v1` + `alibaba/qwen3.8-flash` as the manifest default router works out-of-the-box for judges running `CONFORMANCE_OTARI_API_KEY`, while the built-in **1-click Connect with OpenRouter (`google/gemma-4-31b-it:free`)** lets us test and record our demo 100% for \$0.
3. **Conformance-Proof Dialogs (`P4` & `P5`):** Every `irreversible` action MUST pass through `DIALOGS` with a read-only pre-check (`reviewDetails`) and cancel cleanly on `Escape` / Decline. Copying Cognizant's official `runtime/` unchanged ensures `P1`–`P6` pass reliably.

---

## 7. Ready for Next Phase
- **Next Phase:** **Sprint 1 · Phase 1 — Minimal Steel Thread (ClearRoute Hub + Mercer Modern Museum Peer Locally)**
- **Next Deliverables:**
  1. Copy `reference/agentic-web/skills/agentify-website/runtime/` into `sites/mercer-museum/runtime/` and `sites/clearroute-hub/runtime/`.
  2. Build minimal `mercer-museum` (1 deterministic read action `check_museum_access` + 1 confirm-gated write action `hold_timed_entry`).
  3. Build minimal `clearroute-hub` calling `mercer-museum` across two local ports with `build_network.mjs`, `check_partner.mjs`, and `check_site.mjs --local-site` PASS.
