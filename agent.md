# AGENT.md — ClearRoute (Mercer Heights) Engineering & Agent Guide

> Operating instructions and engineering guardrails for building **ClearRoute**, our entry for the **Open Agentic Web Challenge** (Deadline: **January 11, 2027 at 16:00 UTC / 11:00 PM GMT+7**).

---

## 1. Mission & Product Identity

**ClearRoute** is a \$0, browser-native, privacy-first **Accessible & Allergy-Safe Outing Coordinator** set in **Mercer Heights** (a fictional New York–inspired neighborhood). It coordinates across independent, open agentic websites so people living with physical disabilities (wheelchairs, crutches, mobility limits) and severe/complex allergies can safely plan outings—without uploading sensitive medical/disability profiles to a centralized platform or letting an LLM hallucinate safety.

### Multi-Origin Ecosystem (4 Static Websites on Separate Cloudflare Pages Origins)
1. **Main Hub — `ClearRoute`** (`sites/clearroute-hub/`): Flagship accessible outing planner, local-only profile drawer, multi-agent browser network, itinerary timeline, and `<safety-receipt>` Provenance viewer.
2. **Peer Site 1 — `Mercer Modern Museum`** (`sites/mercer-museum/`): Cultural venue site publishing structured physical-access records (step-free entrance, elevator maintenance windows, door widths, accessible restrooms, quiet room, free companion pass) + confirm-gated timed-entry hold.
3. **Peer Site 2 — `Linden St. Diner`** (`sites/linden-diner/`): Retro 1975 NYC corner diner publishing an honest Allergen & Kitchen Protocol matrix (ingredients, `shared_fryer`, `shared_prep_surface`, dedicated prep verification, wheelchair booth width, accessible restroom) + confirm-gated table hold.
4. **Peer Site 3 — `Mercer Metro Access`** (`sites/mercer-transit/`): Local accessible transit & low-floor ramp shuttle site publishing station elevator alerts, ramp shuttle schedules, and exact step-free rolling distances. *(Built right after Peers 1 & 2 pass conformance.)*

### Bonus Community Building Block
- **`packages/safety-receipt/`**: Zero-dependency reusable `<safety-receipt>` Web Component + Open Accessibility & Allergen Fact JSON Schema so any Open Agentic Web site can display verifiable source provenance and privacy boundaries.

---

## 2. Non-Negotiable Engineering Rules

### Rule 1 — Code Decides Safety; LLMs Coordinate & Explain
- **NEVER** rely on an LLM prompt alone to decide whether a venue is step-free or a dish is allergen-safe.
- All safety verdicts MUST be computed by deterministic JavaScript in `shared/safety-engine.js` (and mirrored in each peer's `site-actions.js`) using exactly four verdicts:
  1. `VERIFIED_SAFE` — Every requested constraint is explicitly verified against structured venue/kitchen records (with a `record_id`).
  2. `CAUTION` — Usable, but requires a specific operational note (e.g., *"Use East Ramp Entrance instead of Main Stairs"* or *"South Gallery elevator closes at 4:00 PM"*).
  3. `BLOCKED` — Fails a hard safety rule (e.g., `shared_fryer_allergens` matches a user allergy, no step-free entrance, or exceeds max rolling distance). **An LLM agent MUST NEVER override a `BLOCKED` verdict.**
  4. `UNVERIFIED` — The user entered a custom **"Other"** allergy/disability need (or a venue lacks explicit verification data for that constraint). **Agents MUST refuse to guess "safe" and explicitly instruct the user to confirm directly with the venue.**

### Rule 2 — Strict Browser-Local Privacy Boundary
- The user's personal Accessibility & Allergy Profile (including free-text "Other" medical/disability notes) lives **exclusively in browser memory / `localStorage`**.
- **No backend database, no login, no server-side storage.**
- Never transmit raw personal notes or identity strings to peer sites; peer queries pass only the minimal structured capability/constraint checks required (enforced via `sly_data` / private-context filtering).
- Every `<safety-receipt>` MUST display both:
  - **Sources Cited:** Exact peer origin + `record_id` + timestamp for every safety fact.
  - **Privacy Guarantee:** Explicit statement of what stayed local in the browser.

### Rule 3 — Open Agentic Web MVP Profile 0.3 & Stage 1 Conformance
Every deployed site MUST pass Cognizant's official automated checker (`reference/agentic-web/conformance/check_site.mjs`) with **0 FAILs and 0 WARNs** before shipping:
- Served over **HTTPS** on public Cloudflare Pages origins (`*.pages.dev`).
- **CORS enabled** on all public agent artifacts via `_headers` (`Access-Control-Allow-Origin: *` on `agent-manifest.json`, `*.network.json`, `links.json`, `agent-mcp.json`, `.well-known/*`, `bridge/*`).
- Agent networks authored in declarative **Neuro SAN `.hocon`** and compiled via `build_network.mjs` (never hand-edit generated `.network.json`, `.well-known/`, or `bridge/` outputs).
- Peer calls MUST list exact peer origins in `allowed_peers` and `links.json`, trigger explicit **browser consent cards** before contacting a peer, and open **explicit confirmation dialogs** before any write/booking action (`place_hold`, `reserve_table`).
- Custom chat UI inputs/buttons MUST include `data-agent-check` attributes (`input`, `send`, etc.) per `conformance/how_it_works.md` so automated Chrome judging finds them reliably.
- Never hardcode or commit API keys, secrets, or personal credentials.

### Rule 4 — True \$0 Stack & Open-Model Reliability
- **Tech stack:** Plain HTML5 + Modern CSS (custom properties) + Vanilla ES Modules JS + JSON. Zero frontend frameworks, zero paid services, zero backend servers.
- **Model compatibility:** Test all agent prompts and tool calls against:
  - **OpenRouter Free Tier:** `google/gemma-4-31b-it:free` (1-click *Connect with OpenRouter*)
  - **Mozilla Otari Default:** `alibaba/qwen3.8-flash` (configured as clean default / 1-click *Connect with Otari* for judges)
- Keep `.hocon` agent instructions concise, unambiguous, and strictly grounded in JSON tool outputs so smaller open-weight models call tools reliably without hallucinating.

### Rule 5 — Accessible, Product-Grade UI/UX
- **Theme support:** Full **Light / Dark / System** (`prefers-color-scheme`) toggle with persisted preference and WCAG AA/AAA color contrast in both themes.
- **Genuine Accessibility:** Full keyboard navigation, visible `:focus-visible` rings, semantic landmarks (`<main>`, `<nav>`, `<aside>`), ARIA live regions for status updates, and `prefers-reduced-motion` support.
- **Zero-Key Instant Utility:** Every site MUST look complete and offer real interactive deterministic exploration *even before* a visitor pastes an API key or connects OpenRouter/Otari.
- **Fictional Venues Only:** Keep all business names 100% fictional (*Mercer Heights*, *Mercer Modern Museum*, *Linden St. Diner*, *Mercer Metro Access*) to avoid third-party trademark issues and prevent any real-world confusion over demo allergy data.
- **Visual System:** Follow `ui.md` (and `design/clearroute-ui-mockup.html`) strictly—*The New Yorker* & Vintage NYC Pocket Guide for ClearRoute Hub, Smithsonian limestone & vertical banners for Museum, 1975 Retro NYC Diner for Linden St. Diner, and NYC MTA black enamel + Singapore Exit-Lift clarity for Transit.

---

## 3. Repository Structure Convention

```text
.
├── agent.md                      # This file (AI & developer guardrails)
├── blueprint.md                  # Architecture, schemas, & phased development roadmap
├── ui.md                         # Visual design system & 4-site UI specifications
├── design/
│   └── clearroute-ui-mockup.html # Approved interactive high-fidelity UI mockup
├── README.md                     # Public GitHub overview & quickstart
├── reference/
│   └── agentic-web/              # Cloned cognizant-ai-labs/agentic-web toolkit (read-only ref)
├── shared/
│   ├── schema/                   # Open Accessibility & Allergen Fact JSON Schema
│   ├── safety-engine.js          # Deterministic 4-verdict safety engine + unit tests
│   └── theme.css                 # Shared accessible design tokens (Light/Dark/System)
├── packages/
│   └── safety-receipt/           # Reusable open-source <safety-receipt> Web Component
├── sites/
│   ├── clearroute-hub/           # Main Flagship Site (Cloudflare Pages Origin #1)
│   ├── mercer-museum/            # Peer 1: Venue/Museum (Cloudflare Pages Origin #2)
│   ├── linden-diner/             # Peer 2: Retro NYC Diner (Cloudflare Pages Origin #3)
│   └── mercer-transit/           # Peer 3: Accessible Transit (Cloudflare Pages Origin #4)
└── tests/                        # Unit tests for safety-engine & schema validation
```

---

## 4. Standard Commands & Verification Loop

Always run these verification checks before marking any phase complete:

```bash
# 1. Run deterministic safety engine unit tests
node --test tests/*.test.mjs

# 2. Build & validate a site's agent network artifacts
node reference/agentic-web/skills/agentify-website/scripts/build_network.mjs \
  sites/<site>/<network>.hocon \
  --manifest sites/<site>/agent-manifest.json

# 3. Serve a site locally with CORS headers (use distinct ports/hosts for peers)
node reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs \
  sites/<site> --host 127.0.0.1 --port <port>

# 4. Validate a partner site before linking it
node reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs \
  <partner-url>

# 5. Run the official judges' conformance checker (local or live HTTPS)
node reference/agentic-web/conformance/check_site.mjs http://127.0.0.1:<port>/ --local-site
node reference/agentic-web/conformance/check_site.mjs https://<live-site>.pages.dev/
```

---

## 5. Working Agreements & Phase Discipline

1. **Follow `blueprint.md` phases in order:** Never skip Sprint 1's live HTTPS "Steel Thread" gate—prove cross-origin consent + OpenRouter + `check_site.mjs PASS` live before building full UI/peers.
2. **Phase Documentation Requirement:** At the end of EVERY phase (`0` through `7`), write a comprehensive phase report in `development docs/documentation_phase_<number>.md` documenting everything built, commands run, verification results, decisions made, and handoff state for the next phase.
3. **Keep every site submittable:** After every meaningful edit, re-run `build_network.mjs --check` and `check_site.mjs` so conformance never regresses.
3. **Explain technical choices in plain English:** Keep code modular, readable, and well-commented so both developers and newcomers can understand every file.
4. **No secret leakage:** Never commit `.env` files, OpenRouter keys, or Otari keys to Git.
