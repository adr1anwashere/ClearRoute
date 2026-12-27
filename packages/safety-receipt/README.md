# `<safety-receipt>` — Reusable Open Agentic Web Provenance Component

A single-file, **zero-dependency** Web Component (`Shadow DOM`) built during the **Open Agentic Web Challenge** so any browser-native agentic website can display transparent source attribution, WCAG colorblind-safe safety verdicts (`VERIFIED_SAFE` / `CAUTION` / `BLOCKED` / `UNVERIFIED`), and explicit browser-local privacy guarantees.

## 2-Line Drop-In Usage

```html
<script type="module" src="./safety-receipt.js"></script>
<safety-receipt id="receipt" receipt-title="VENUE PROVENANCE" receipt-subtitle="MVP 0.3"></safety-receipt>

<script type="module">
  document.getElementById("receipt").data = {
    title: "CLEARROUTE PROVENANCE",
    subtitle: "MERCER HEIGHTS · MVP 0.3",
    privacyProof: {
      private_profile_bytes_sent: 0,
      silent_bookings: "BLOCKED",
      llm_safety_override: "FORBIDDEN",
    },
    records: [
      {
        record_id: "MUS-ELV-02",
        source_origin: "https://clearroute-mercer-museum.pages.dev",
        verdict: "CAUTION",
        note: "South Gallery Floor 2 lift closes at 16:00 Saturday",
      },
      {
        record_id: "KIT-DISH-02",
        source_origin: "https://clearroute-linden-diner.pages.dev",
        verdict: "BLOCKED",
        note: "Shared Fryer #2 with sesame",
      },
    ],
  };
</script>
```

## Features
- **Zero dependencies & CSP-friendly:** Plain ES Module + Shadow DOM; no build tools or external CDNs required.
- **Colorblind-safe verdicts:** Every status pairs an unmistakable icon, explicit text code, and high-contrast Light/Dark palette.
- **Inherits Light / Dark mode automatically:** Reads `--cr-receipt-bg`, `--cr-ink`, `--cr-border-strong`, and `--v-*` CSS custom properties with accessible fallbacks.
- **Paired Open Schema:** Designed to render records conforming to [`shared/schema/access-allergen-v1.schema.json`](../../shared/schema/access-allergen-v1.schema.json).
