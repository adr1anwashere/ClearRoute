# UI.md — ClearRoute (Mercer Heights) Visual Design System & Mockup Spec

> **Design Philosophy:** *Museum-grade NYC civic clarity meets warm editorial craft.*
> Every website in the Mercer Heights ecosystem has its own unmistakable real-world visual character while sharing one rock-solid, WCAG AA/AAA-accessible foundation (Light / Dark / System theme support, `A+` Larger Text mode, keyboard navigation, and colorblind-safe 4-verdict badges).
>
> **Interactive Reference Mockup:** [design/clearroute-ui-mockup.html](./design/clearroute-ui-mockup.html)

---

## 1. Global Accessibility & UX Foundations (All 4 Sites)

1. **Never Color Alone (4-Verdict Safety System):** Every safety verdict MUST pair **Icon + Explicit Label + High-Contrast Color** so colorblind and low-vision users never misread a risk:
   - `✓ VERIFIED SAFE` (or `✓ SAFE`) — Explicitly certified by venue/kitchen data
   - `⚠ CAUTION` — Usable with an operational note (e.g., East Ramp entrance, 4:00 PM elevator cutoff)
   - `✕ BLOCKED` — Hard safety fail (e.g., shared fryer with user allergen, broken lift) — LLM cannot override
   - `? UNVERIFIED` — Custom **"Other"** allergy or disability need not certified in venue records (never styled green!)
2. **Light / Dark / System Theme Toggle:** Persisted choice (`light` | `dark` | `system`) listening to `window.matchMedia('(prefers-color-scheme: dark)')`.
3. **Motor & Low-Vision Ergonomics:**
   - Minimum `40px–44px` interactive tap targets (`.cr-tap`) for users navigating with motor impairments, crutches, or wheelchair-mounted devices.
   - `A+` **Larger Text** toggle (`.cr-large-text`, `112%` root scale) in the header.
   - High-visibility `3px solid` `:focus-visible` outlines with `2px` offset.
   - Full `prefers-reduced-motion: reduce` support disabling hover lifts and switch transitions.
4. **Zero-Key Instant Utility:** Every site loads fully interactive with live deterministic safety checks *before* a visitor connects OpenRouter, Mozilla Otari, or BYOK.
5. **Automated Conformance Selectors:** Custom chat/planner inputs and submit buttons MUST include `data-agent-check="input"` and `data-agent-check="send"` for `conformance/check_site.mjs`.

---

## 2. Typography Stack (Zero External Font CDN Required)

| Role | Font Stack | Where Used |
| :--- | :--- | :--- |
| **Editorial Masthead Display** | `"Didot", "Bodoni MT", "Iowan Old Style", Georgia, serif` | ClearRoute Hub masthead (`CLEARROUTE`) |
| **Classical / Editorial Serif** | `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif` | Section headings, Mercer Modern Museum signage, venue titles, italic editorial notes |
| **Clean UI & Transit Sans** | `-apple-system, BlinkMacSystemFont, "Helvetica Neue", "Inter", "Segoe UI", sans-serif` | Body copy, buttons, profile toggles, NYC MTA station titles |
| **Provenance & Ledger Monospace** | `ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace` | `record_id` citations (`MUS-ELV-02`, `KIT-DISH-04`), times, prices, distances, `<safety-receipt>`, retro diner pin-letter board |

---

## 3. Core Design Tokens (`shared/theme.css`)

### 3.1 ClearRoute Hub — Light Mode (*"Archival Press"*)
Inspired by *The New Yorker* and vintage New York City pocket guides:
- `--cr-bg`: `#F4EFE4` (warm archival newsprint paper)
- `--cr-surface`: `#FCF9F2` (letterpress ivory folio)
- `--cr-surface-2`: `#EAE2D1` (warm linen secondary bar)
- `--cr-surface-3`: `#F7F3E9` (soft parchment inset)
- `--cr-border`: `#CFC5B0` (antique hairline rule)
- `--cr-border-strong`: `#1B1917` (crisp editorial ink rule)
- `--cr-ink`: `#181614` (deep letterpress ink)
- `--cr-muted`: `#4E4940` (warm graphite)
- `--cr-subtle`: `#70685B` (caption ink)
- `--cr-accent`: `#9E3018` (*New Yorker* vermilion-brick)
- `--cr-accent-soft`: `#F9E8E3`
- `--cr-accent-ink`: `#FFFBF7`
- `--cr-receipt-bg`: `#FFFDF8` (physical ticket-stub slip)
- `--cr-shadow`: `3px 3px 0px rgba(24, 22, 20, 0.08)` (flat print offset shadow, not fuzzy SaaS blur)

### 3.2 ClearRoute Hub — Dark Mode (*"Late-Night Reading Room"*)
Warm obsidian & brass-lamp study palette (high contrast without stark blue-black glare):
- `--cr-bg`: `#12100E`
- `--cr-surface`: `#1B1815`
- `--cr-surface-2`: `#26211C`
- `--cr-surface-3`: `#161310`
- `--cr-border`: `#3A332A`
- `--cr-border-strong`: `#D6CBB8`
- `--cr-ink`: `#F3EDE2`
- `--cr-muted`: `#BFB6A6`
- `--cr-subtle`: `#948B7B`
- `--cr-accent`: `#E26D53`
- `--cr-accent-soft`: `rgba(226, 109, 83, 0.16)`
- `--cr-accent-ink`: `#170B08`
- `--cr-receipt-bg`: `#201C18`
- `--cr-shadow`: `3px 3px 0px rgba(0, 0, 0, 0.42)`

### 3.3 Four-Verdict Semantic Tokens (Light / Dark)
| Verdict | Light Surface / Border / Ink | Dark Surface / Border / Ink |
| :--- | :--- | :--- |
| **`VERIFIED_SAFE`** | `#E5F3EA` / `#8EC9A6` / `#11532F` | `rgba(34,197,94,0.14)` / `rgba(74,222,128,0.36)` / `#86EFAC` |
| **`CAUTION`** | `#FDF2DC` / `#E8C074` / `#804404` | `rgba(245,158,11,0.16)` / `rgba(251,191,36,0.38)` / `#FDE047` |
| **`BLOCKED`** | `#FCE7E6` / `#E9A6A4` / `#931B1B` | `rgba(239,68,68,0.16)` / `rgba(248,113,113,0.42)` / `#FCA5A5` |
| **`UNVERIFIED`** | `#EAEBF9` / `#B5BCEB` / `#312B8F` | `rgba(129,140,248,0.18)` / `rgba(165,180,252,0.42)` / `#C7D2FE` |

---

## 4. Site-by-Site Visual Architecture (4 Distinct Personalities)

### 4.1 Main Hub — `ClearRoute` (`clearroute-hub.pages.dev`)
**Reference:** *The New Yorker* & Vintage NYC Pocket City Guide

- **Masthead:**
  - Top monospace edition dateline (`VOL. I · MERCER HEIGHTS EDITION · OPEN AGENTIC WEB · PRICE: $0`).
  - Classic **double editorial rule** (`3px` thick + `1px` thin) above and below the centered display serif masthead **`CLEARROUTE`**, flanked by an italic editorial motto on the left and the `Instant Mode · Connect OpenRouter` press-bordered status button on the right.
- **3-Column Desktop Grid (`lg:grid-cols-12`, single-column stacked on mobile):**
  1. **Column I (3 cols) — Section I: Private Pocket Profile Folio (`.ed-folio`):**
     - Framed in `1.5px` ink rules with a tilted green rubber-ink stamp **`LOCAL · 0B`** in the top-right corner.
     - Tactile toggle pills for Mobility (`Power Wheelchair`, `Crutches / Cane`, `Step-Free Only`, `Accessible Restroom`), **Max Rolling Distance slider (`150m–850m`)**, Severe Allergies (`Peanuts`, `Tree Nuts`, `Sesame`, `Shellfish`, `Dairy`, `Gluten`), **`Strict Cross-Contamination`** switch, **Custom "Other" Input** (with explicit *"Never guesses"* `? UNVERIFIED` badge), Budget slider, and Free Companion Pass switch.
  2. **Column II (6 cols) — Section II: Outing Desk & Saturday Dispatch:**
     - **Inquiry Bar** (`data-agent-check="input"`, `data-agent-check="send"`) + 3 one-click judge demo buttons (`Saturday Outing ($80)`, `Test "Mustard" → UNVERIFIED`, `Compare Shared Fryer`).
     - **Editor’s Safety Notes:** Left-accented editorial callout (`border-left: 5px solid var(--cr-accent)`) highlighting caught traps before the user steps out.
     - **Verified Afternoon Itinerary:** Printed pocket-guide schedule with monospace time column on the left and subtle visual echoes of each peer site on its card:
       - Museum card capped with the **5px Smithsonian multi-color stripe** + `✳` starburst mark
       - Transit card styled as a **mini jet-black NYC enamel sign** with oxidized teal border, circular blue `(M)` bullet, and yellow **`EXIT B · LIFT`** badge
       - Diner card capped with the **Retro Diner red + forest-green dual stripe** (`EST. 1975`)
     - **Live Deterministic Kitchen Ledger:** 2-column live dish grid updating immediately as profile toggles change.
  3. **Column III (3 cols) — `<safety-receipt>` Physical Perforated Ticket Stub:**
     - Off-white receipt paper (`.receipt-paper`) with CSS sawtooth/perforated top and bottom tear edges (`.receipt-saw-top`, `.receipt-saw-bottom`).
     - Centered monospace receipt header (`CLEARROUTE PROVENANCE · MERCER HEIGHTS · MVP 0.3`).
     - 4-verdict tally grid + dotted-separator cited record rows (`MUS-ENT-01`, `MUS-ELV-02`, `KIT-DISH-02`, `KIT-DISH-04`, `TRN-M14-A`, `CUSTOM-GATE`).
     - Monospace privacy ledger (`PRIVATE PROFILE SENT: 0 BYTES`, `SILENT BOOKINGS: BLOCKED`, `LLM SAFETY OVERRIDE: FORBIDDEN`) finished with a tilted rubber-ink stamp: **`✓ VERIFIED BY CODE · OPEN WEB`**.
- **Modals (Cross-Origin Consent Card & Confirm-Gated Write Dialogs):**
  - Styled as crisp ink-bordered `.ed-folio` overlays with dark archival backdrop blur, explicit origin list or reservation details, and unambiguous **Cancel** vs. **Approve / Confirm** buttons.

---

### 4.2 Peer Site 1 — `Mercer Modern Museum` (`clearroute-mercer-museum.pages.dev`)
**Reference:** Smithsonian Institution (Beaux-Arts limestone architecture + bold vertical color-blocked facade banners)

- **Canvas:** Warm carved limestone/granite architectural block grid (`.mus-limestone`: `#E9E5DC` light / `#1A1F29` dark).
- **Header:** Classical serif institution title (`Mercer Modern Museum`) with crimson starburst emblem (`✳`) and `Open Agentic Web Ready` badge.
- **4 Interactive Vertical Hanging Banners (`.smith-banner`):**
  - Every banner has the iconic **multi-color striped top cap** (`#F4A261 | #22D3EE | #9B4D96 | #E03131 | #EB5E28 | #F2C14E`), dark atmospheric graphic artwork, bold vertical display word (`writing-mode: vertical-rl; transform: rotate(180deg)`), and solid color-blocked institutional footer:
    1. **`VISIT`** — Crimson Red (`#E03131`) · `MUS-ENT-01` (East Step-Free Ramp, 108cm doors)
    2. **`ACCESS`** — Coral Tangerine (`#E85D2A`) · `MUS-ELV-02` (⚠ 4:00 PM Floor 2 Elevator Maintenance)
    3. **`ENGAGE`** — Marigold Yellow (`#F0C42D`, dark ink) · `MUS-PASS-03` (Free Companion Admission & Accessible Restrooms)
    4. **`QUIET`** — Gallery Cyan-Teal (`#0CA6A6`) · `MUS-SEN-04` (Quiet Room 1B & Power-Chair Charging)
  - Clicking any banner updates the live structured Record Detail panel directly below.

---

### 4.3 Peer Site 2 — `Linden St. Diner` (`clearroute-linden-diner.pages.dev`)
**Reference:** 1970s Retro New York American Diner (*The New Yorker* rainy night diner, Bleecker St. 1975 corner diner, brushed chrome & forest-green booths)

- **Exterior Frame:** Brushed stainless-steel metallic border (`.diner-chrome-frame`) + ribbed chrome counter divider strip (`.diner-counter-stripe`).
- **Marquee Header:** Rich cherry-wood gradient (`#4B1D14 → #7A2E1E → #3C1610`) housing a glowing diner-red neon box sign: **`LINDEN ST. DINER`** (`EST. 1975 · 188 Linden & Bleecker`).
- **Left Column — Iconic Black Pin-Letter Menu Board + Forest-Green Booth Card:**
  - Ribbed matte-black letterboard (`.diner-letterboard`) framed in brushed aluminum displaying `ALLERGEN-SAFE BOARD · DEDICATED STATION A` in wide-tracked uppercase monospace white lettering (with shared-fryer dishes explicitly struck through!).
  - Forest-green vinyl booth card (`#22543D` border, `#E6F2EC` light tint) publishing `KIT-ACC-01` (zero-step 102cm entry, 74cm knee-clearance tables, accessible restroom).
- **Right Column — Kitchen & Fryer Transparency Menu:**
  - Warm cream Formica backdrop (`#FBF4E4` light / `#1D1815` dark) with dish cards explicitly showing `shared_fryer_allergens` (`KIT-DISH-02` → `✕ SHARED FRYER: SESAME`) vs. `dedicated_prep_surface: true` (`KIT-DISH-04` → `✓ DEDICATED STATION A`).

---

### 4.4 Peer Site 3 — `Mercer Metro Access` (`clearroute-mercer-transit.pages.dev`)
**Reference:** Massimo Vignelli / NYC MTA Signature Subway Signage + Singapore MRT Exit-to-Lift Wayfinding Clarity

- **Structural Frame:** Oxidized **NYC Subway-Iron Teal railing frame** (`.mta-railing`, `#0D7A72 → #095C56`, `#06423D` iron border).
- **Mounted Station Sign (`.mta-enamel-sign`):**
  - Jet-black porcelain enamel (`#0A0C0F`) topped by the unmistakable **2px horizontal white rule**.
  - Crisp white bold Helvetica-style station header (`Mercer Heights · 42–46 St Access Hub`).
  - Authentic circular NYC route bullets: Red `(1)(2)` `#EE352E`, Green `(4)(5)` `#00933C`, Yellow `(N)(Q)` `#FCCC0A` (black text), Blue `(A)(C)` `#2850AD`, Orange `(M)` `#FF6319`, and pill badge `M14-A SHUTTLE` (`#0057B8`).
  - Iconic **high-contrast blue square wheelchair badge** (`#0057B8`) paired directly with Singapore-inspired yellow alphanumeric exit routing: **`EXIT B · MERCER PLAZA`**.
- **Live Status Boards:** Matching black-enamel high-contrast status cards contrasting **`EXIT B` (`✓ RAMP LIVE` — M14-A Low-Floor Shuttle, 680m → 110m roll)** against **`EXIT A` (`✕ OUT OF SERVICE` — Subway Lift EL-409)**.

---

## 5. Responsive & Mobile Behavior

- **Desktop (`>= 1024px` / `lg:`):** Full 3-column editorial layout (`3 / 6 / 3` cols) on ClearRoute Hub; 4-across vertical Smithsonian banners on Museum; 5/7 split on Diner; 2-column status grid on Transit.
- **Tablet & Mobile (`< 1024px`):** Clean single-column vertical flow with zero horizontal page overflow; 2×2 grid for Smithsonian banners; horizontal scrollable preview/nav strips where needed; all buttons maintain `>= 40px` touch height.

---

## 6. Implementation Notes for Sprint 1 & Sprint 2

- During **Sprint 1 (Steel Thread)**, we build clean minimal functional scaffolds first so we hit live HTTPS + `check_site.mjs PASS` by Day 3.
- During **Sprint 2 (Phases 4 & 5)**, we port every token and component pattern documented in this file into `shared/theme.css`, `packages/safety-receipt/safety-receipt.js`, and each of the 4 static websites (`sites/clearroute-hub/`, `sites/mercer-museum/`, `sites/linden-diner/`, `sites/mercer-transit/`) using **pure vanilla CSS** (zero Tailwind CDN dependency in production so every site works offline/under strict CSP with zero external requests!).
