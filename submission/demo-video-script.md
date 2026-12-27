# ClearRoute (Mercer Heights) — 1:50 Human-Narrated Demo Video Script

> **Hackathon Video Rules Reminder:**
> - **Length:** Strictly **under 2:00** (target **1:48–1:52** — judges are not required to watch past 2:00).
> - **Voice:** **YOUR real human voice** explaining the project (no AI-generated narration).
> - **Footage:** Live browser footage showing the project actually running on `https://clearroute-hub.pages.dev/`.
> - **Clean audio/visuals:** No copyrighted background music, no third-party trademarks.
> - **Upload:** Public YouTube video link pasted into the Devpost submission form.

---

## Pre-Recording Setup (2 Minutes Before Hitting Record)
1. Open Chrome at `1440×900` (100% zoom, hide bookmarks bar & unrelated tabs).
2. Have 4 tabs open in order:
   - Tab 1: `https://clearroute-hub.pages.dev/` (already connected to OpenRouter `$0` free model like `nvidia/nemotron-3.5-lightning:free` or `z-ai/glm-5.3:free`, scrolled cleanly to the top masthead)
   - Tab 2: `https://clearroute-mercer-museum.pages.dev/`
   - Tab 3: `https://clearroute-linden-diner.pages.dev/`
   - Tab 4: `https://clearroute-mercer-transit.pages.dev/`
3. Test microphone audio once; speak calmly and conversationally (like walking a friend through something you're proud of!).

---

## Shot-by-Shot Script (~110 Seconds Total)

### `0:00 – 0:15` · The Real-World Hook *(On Tab 1: ClearRoute Hub masthead & Private Profile)*
- **On screen:** Start on `https://clearroute-hub.pages.dev/` showing the editorial masthead, Private Profile card (`LOCAL · 0B`), and `<safety-receipt>` ticket stub. Briefly toggle **Light / Dark** once.
- **Say:**
  > *"I built ClearRoute for my friends who live with mobility disabilities and severe food allergies. Planning one simple afternoon out is still broken: websites hide shared fryers or elevator outages, generic chatbots hallucinate safety, and you shouldn't have to upload your medical profile to some corporate travel app just to go out."*

### `0:15 – 0:38` · Zero-Key Deterministic Truth & Refusal-to-Guess *(Still on Tab 1)*
- **On screen:**
  1. Point to **Your Private Profile** (`LOCAL · 0B` stamp): Power Wheelchair, Step-Free Only, Max 400m roll, Peanut & Sesame allergies, **Strict Cross-Contamination ON**.
  2. Click the **Strict Cross-Contamination** toggle off and back on — show *Crispy Chickpea Bowl* flipping between `⚠ CAUTION` and `✕ BLOCKED (Fryer #2 sesame)` instantly in **Editor’s Safety Notes** and the **Kitchen Ledger**.
  3. Type **`Mustard`** into **Other (Custom Need)** and click **Add** — watch **`? UNVERIFIED`** appear right away on the itinerary and `<safety-receipt>`. Remove `Mustard` for the main Saturday run.
- **Say:**
  > *"First, your disability and allergy profile stays strictly in your browser—zero servers, zero bytes sent raw. And code—not an LLM—decides safety. Watch what happens when I toggle strict cross-contamination: deterministic rules block a shared sesame fryer immediately. And if I type an unusual allergy like Mustard into Other, ClearRoute refuses to guess safe—it flags UNVERIFIED and tells you to confirm directly."*

### `0:38 – 1:18` · Live 4-Agent Cross-Origin Magic *(Tab 1 → Consent Cards → Brief Peek at Tabs 2, 3, 4)*
- **On screen:**
  1. Scroll smoothly to **Section II · Ask ClearRoute** and click **`▶ Plan Full Saturday Outing ($80)`** (so you don't waste time typing!).
  2. As the browser pops up the **Cross-Origin Consent Cards** for `clearroute-mercer-museum.pages.dev`, `clearroute-linden-diner.pages.dev`, and `clearroute-mercer-transit.pages.dev`, pause 1 second so judges clearly see the consent prompt, then click **Allow**.
  3. While/after the response renders, quickly flash Tabs 2, 3, and 4 for ~2 seconds each (Smithsonian Museum banners, 1975 Retro Diner black pin-letter board, NYC Subway black-enamel `EXIT B · LIFT` board), then return to Tab 1 to show the cited itinerary answer!
- **Say:**
  > *"Now let's run our 4-agent browser network live—on my own free OpenRouter key. ClearRoute doesn't scrape or centralize data. Instead, with my explicit consent, it fetches published open agent networks from three independent local websites—Mercer Modern Museum, Linden St. Diner, and Mercer Metro Access—and runs them right inside my browser. Together, the agents catch three real traps: the museum's Floor 2 elevator closes at 4 PM so we go there first via the East Ramp; the subway lift at Exit A is out and the 680-meter walk is too far so it adds the M14-A ramp shuttle at Exit B; and it blocks a shared sesame fryer at the diner while keeping the whole outing at 70 dollars under our 80-dollar budget."*

### `1:18 – 1:40` · Provenance Receipt, Confirm Gate & Open-Source Drop-In *(Tab 1 right rail)*
- **On screen:** Hover over the physical ticket-stub **`<safety-receipt>`** on the right showing every cited `record_id` (`MUS-ENT-01`, `MUS-ELV-02`, `KIT-DISH-02`, `KIT-DISH-04`, `TRN-M14-A`) and `PRIVATE PROFILE SENT: 0 BYTES`. Optionally click **Save Current Plan Locally** (or show the confirm dialog).
- **Say:**
  > *"Every safety claim is backed by a verifiable record ID and origin inside our perforated safety-receipt panel—which we packaged as a zero-dependency Web Component and open JSON Schema anyone can drop into their own agentic website in two lines. All four sites run statically for zero dollars on Cloudflare Pages and pass the official Stage 1 conformance checker with zero warnings."*

### `1:40 – 1:50` · Human Close
- **On screen:** Scroll cleanly back up to the ClearRoute masthead & Verified Itinerary.
- **Say:**
  > *"That's ClearRoute: open, browser-native, privacy-first, and built for real people who deserve to go out safely. Thanks for watching!"*
