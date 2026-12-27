# Development Documentation — Phase 2 (Live Cloudflare Pages HTTPS & Cross-Origin Proof)

> **Sprint:** Sprint 1 — The Live "Steel Thread"
> **Phase:** Phase 2 — Live Cloudflare Pages HTTPS Deployment & Conformance Proof
> **Date Completed:** December 27, 2026
> **Status:** ✅ COMPLETE (Sprint 1 Exit Gate Passed — Zero Warnings, Zero Failures on Live Public HTTPS!)

---

## 1. Objective
Eliminate all production hosting, HTTPS, CORS, and cross-origin bridge risk upfront on Day 1:
- Add spec-compliant Cloudflare Pages `_headers` files (CORS on all 6 public agent/discovery files + sandbox-worker CSP, with no `X-Frame-Options` blocking `bridge/`).
- Deploy **Peer 1 (`Mercer Modern Museum`)** and **Main Hub (`ClearRoute Hub`)** to **2 separate Cloudflare Pages HTTPS projects** (`*.pages.dev`).
- Re-wire `ClearRoute Hub` to call `Mercer Modern Museum` over live public HTTPS (`https://clearroute-mercer-museum.pages.dev/mercer_museum`).
- Pass `check_partner.mjs` and the official judges' `conformance/check_site.mjs` against **both live public HTTPS URLs** with **0 FAILs and 0 WARNs**.

---

## 2. Live Production URLs Deployed (\$0 Free Tier)

| Site | Role | Cloudflare Pages Project | Live Public HTTPS URL | Network URL |
| :--- | :--- | :--- | :--- | :--- |
| **ClearRoute Hub** | Origin 1 (Main Hub) | `clearroute-hub` | `https://clearroute-hub.pages.dev/` | `https://clearroute-hub.pages.dev/clearroute_hub` |
| **Mercer Modern Museum** | Origin 2 (Peer 1) | `clearroute-mercer-museum` | `https://clearroute-mercer-museum.pages.dev/` | `https://clearroute-mercer-museum.pages.dev/mercer_museum` |

*(Authenticated via existing local Wrangler OAuth session on Cloudflare account `cd08aa782fe9ebfcefb000e76d444e39`.)*

---

## 3. Configuration & Files Added / Updated

1. **Cloudflare Pages `_headers`** added to both `sites/mercer-museum/_headers` and `sites/clearroute-hub/_headers`:
   - `Access-Control-Allow-Origin: *` on `/agent-manifest.json`, `/<network>.network.json`, `/links.json`, `/agent-mcp.json`, `/.well-known/nsdeploy.json`, and `/.well-known/nsdeploy-agent.json`.
   - Strict CSP on `/runtime/sandbox-worker.js`: `default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`.
   - Zero `X-Frame-Options` / restrictive `frame-ancestors` on `/bridge/*` so cross-origin action bridges load cleanly in hidden iframes.
2. **Production URL Wiring in `sites/clearroute-hub/`:**
   - Updated `clearroute_hub.hocon` (`link_labels` + `tools`), `agent-manifest.json` (`allowed_peers`), and `script.js` (`App.PARTNERS`) from local `http://127.0.0.1:8091` to `https://clearroute-mercer-museum.pages.dev`.
   - Rebuilt all compiled artifacts with `build_network.mjs` (**0 errors, 0 warnings**).
3. **Documentation Sync:** Updated `blueprint.md` and `ui.md` to record exact live `.pages.dev` project naming (`clearroute-hub.pages.dev`, `clearroute-mercer-museum.pages.dev`, and planned `clearroute-linden-diner.pages.dev` / `clearroute-mercer-transit.pages.dev`).

---

## 4. Verification Results (Live Public HTTPS)

### 4.1 Live Cross-Origin Partner Check (`check_partner.mjs`)
```bash
node reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs \
  https://clearroute-mercer-museum.pages.dev/mercer_museum \
  --origin https://clearroute-hub.pages.dev
```
- **Result:** ✅ **`OK: https://clearroute-mercer-museum.pages.dev/mercer_museum can be called from https://clearroute-hub.pages.dev.`**
- *Note:* Cloudflare Pages automatically clean-URL-redirects `/bridge/action-bridge.html` → `/bridge/action-bridge`, which `check_partner.mjs` confirmed the runtime follows cleanly.

### 4.2 Official Judges' Conformance Check (`conformance/check_site.mjs` — Production Mode, NO `--local-site`)

1. **`https://clearroute-mercer-museum.pages.dev/`**
   - `S1 site.url`: ✅ PASS
   - `S2 site.https`: ✅ **PASS** *(Uses https — zero warnings!)*
   - `M1–M5`, `L1`, `N1–N12`, `F1`, `R1`: ✅ **ALL PASS**
   - Headless Chrome (`Chrome/159.0.8154.113`): `P1`, `P3`, `P4` (`Confirm simulated timed-entry hold?`), `P5`, `P6`: ✅ **ALL PASS**
   - **Verdict:** ✅ **`Result: PASS`**

2. **`https://clearroute-hub.pages.dev/`**
   - `S1 site.url`: ✅ PASS
   - `S2 site.https`: ✅ **PASS** *(Uses https — zero warnings!)*
   - `M1–M5`, `L1`, `N1–N12` (`N5`: 2 agents; `N9`: HTTPS peer `https://clearroute-mercer-museum.pages.dev/mercer_museum`), `F1`, `R1`: ✅ **ALL PASS**
   - Headless Chrome (`Chrome/159.0.8154.113`):
     - `P1`: ✅ PASS (7 model turns)
     - `P3`: ✅ PASS (`website_get_local_profile`)
     - `P4`: ✅ PASS (`Save this verified itinerary locally?` cancelled cleanly on Escape)
     - `P5`: ✅ PASS (Live cross-origin consent card **`"🔗 Contact Mercer Modern Museum on your behalf? clearroute-mercer-museum.pages.dev"`** cancelled cleanly on Decline!)
     - `P6`: ✅ PASS
   - **Verdict:** ✅ **`Result: PASS`**

---

## 5. Manual Live OpenRouter Smoke Test (Ready for User)
Both sites include Cognizant's built-in **1-click Connect with OpenRouter (`google/gemma-4-31b-it:free`, \$0)** inside **⚙ AI model settings**:
1. Open `https://clearroute-hub.pages.dev/` in your browser.
2. Scroll to **Ask ClearRoute** → open **⚙ AI model settings** → click **Connect with OpenRouter** (signs in free with no credit card).
3. Ask: *"Check my local profile and ask Mercer Modern Museum if Saturday at 16:30 works for a power wheelchair."*
4. Watch the live cross-origin consent card pop up for `clearroute-mercer-museum.pages.dev`, click **Allow**, and watch the Museum's agent report the `MUS-ELV-02` 16:00 elevator cutoff!

---

## 6. Sprint 1 Complete — Ready for Sprint 2!
- **Sprint 1 Outcome:** Every single technical risk (Node 22, Chrome, `build_network.mjs`, `check_partner.mjs`, Cloudflare Pages multi-origin HTTPS, CORS `_headers`, cross-origin consent cards, confirm-gated dialogs, and `conformance/check_site.mjs` production **PASS**) is **100% proven live**!
- **Next Phase:** **Sprint 2 · Phase 3 — Open Safety Schema, Mercer Heights Datasets & Deterministic `safety-engine.js` (+ Unit Tests)**
