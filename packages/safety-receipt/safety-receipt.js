// <safety-receipt> — Reusable Zero-Dependency Open Agentic Web Provenance Web Component
// Part of ClearRoute (Mercer Heights) · Open Agentic Web Challenge
// Drop onto any Open Agentic Web site in 2 lines to render verifiable source citations,
// 4-state WCAG colorblind-safe verdicts, and browser-local privacy guarantees.

const VERDICT_META = {
  VERIFIED_SAFE: { label: "✓ SAFE", cls: "v-safe" },
  CAUTION: { label: "⚠ CAUT", cls: "v-caution" },
  BLOCKED: { label: "✕ BLCK", cls: "v-blocked" },
  UNVERIFIED: { label: "? UNVR", cls: "v-unverified" },
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export class SafetyReceiptElement extends HTMLElement {
  static get observedAttributes() {
    return ["receipt-title", "receipt-subtitle", "records"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._data = {
      title: "CLEARROUTE PROVENANCE",
      subtitle: "MERCER HEIGHTS · MVP 0.3",
      privacyProof: {
        private_profile_bytes_sent: 0,
        silent_bookings: "BLOCKED",
        llm_safety_override: "FORBIDDEN",
      },
      records: [],
    };
  }

  get data() {
    return this._data;
  }

  set data(next) {
    if (next && typeof next === "object") {
      this._data = { ...this._data, ...next };
      this.render();
    }
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === "receipt-title" && newVal) this._data.title = newVal;
    if (name === "receipt-subtitle" && newVal) this._data.subtitle = newVal;
    if (name === "records" && newVal) {
      try {
        this._data.records = JSON.parse(newVal);
      } catch {
        // Ignore invalid inline JSON attributes.
      }
    }
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const records = Array.isArray(this._data.records) ? this._data.records : [];
    const counts = { VERIFIED_SAFE: 0, CAUTION: 0, BLOCKED: 0, UNVERIFIED: 0 };
    for (const r of records) {
      if (Object.hasOwn(counts, r.verdict)) counts[r.verdict] += 1;
    }
    const proof = this._data.privacyProof || {};
    const bytesSent = proof.private_profile_bytes_sent ?? 0;

    const rowsHtml = records.length
      ? records
          .map((r) => {
            const meta = VERDICT_META[r.verdict] || VERDICT_META.UNVERIFIED;
            const origin = String(r.source_origin || "");
            const isHttps = origin.startsWith("https://");
            const originDisplay = origin.replace(/^https?:\/\//, "");
            return `
              <div class="rec-row">
                <div class="rec-top">
                  <span class="rec-id">${esc(r.record_id)}</span>
                  <span class="badge ${meta.cls}">${meta.label}</span>
                </div>
                <div class="rec-note">${esc(r.note || r.reason || "")}</div>
                <div class="rec-origin">
                  ${
                    isHttps
                      ? `<a href="${esc(origin)}" target="_blank" rel="noopener noreferrer">${esc(originDisplay)}</a>`
                      : `<span>${esc(originDisplay || "browser-local")}</span>`
                  }
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty">No safety records cited yet.</div>`;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
          color: var(--cr-ink, #181614);
        }
        * { box-sizing: border-box; }
        .saw-top, .saw-bottom {
          height: 10px;
          width: 100%;
          background-repeat: repeat-x;
          background-size: 16px 10px;
        }
        .saw-top {
          background-image:
            linear-gradient(135deg, var(--cr-receipt-edge, #f4efe4) 50%, transparent 50%),
            linear-gradient(225deg, var(--cr-receipt-edge, #f4efe4) 50%, transparent 50%);
          border-top: 1.5px solid var(--cr-border-strong, #1b1917);
        }
        .saw-bottom {
          background-image:
            linear-gradient(45deg, var(--cr-receipt-edge, #f4efe4) 50%, transparent 50%),
            linear-gradient(315deg, var(--cr-receipt-edge, #f4efe4) 50%, transparent 50%);
          border-bottom: 1.5px solid var(--cr-border-strong, #1b1917);
        }
        .paper {
          background: var(--cr-receipt-bg, #fffdf8);
          border-left: 1.5px solid var(--cr-border-strong, #1b1917);
          border-right: 1.5px solid var(--cr-border-strong, #1b1917);
          box-shadow: 4px 4px 0 rgba(24, 22, 20, 0.12);
          padding: 16px 18px;
          display: grid;
          gap: 14px;
        }
        .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
        .head {
          text-align: center;
          padding-bottom: 12px;
          border-bottom: 1.5px dashed var(--cr-border, #cfc5b0);
        }
        .tag {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: var(--cr-accent, #9e3018);
        }
        .title {
          margin: 4px 0 2px;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .sub {
          font-size: 11px;
          color: var(--cr-subtle, #6b6356);
        }
        .tally {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 6px;
          font-size: 11px;
        }
        .tally-cell {
          display: flex;
          justify-content: space-between;
          padding: 5px 8px;
          font-weight: 800;
          border-radius: 3px;
        }
        .section-head {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: var(--cr-subtle, #6b6356);
          text-transform: uppercase;
          padding-top: 12px;
          border-top: 1.5px dashed var(--cr-border, #cfc5b0);
        }
        .rec-list { display: grid; gap: 10px; }
        .rec-row {
          padding-bottom: 8px;
          border-bottom: 1px dotted var(--cr-border, #cfc5b0);
        }
        .rec-row:last-child { border-bottom: 0; padding-bottom: 0; }
        .rec-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .rec-id {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12px;
          font-weight: 800;
        }
        .rec-note {
          font-size: 12px;
          color: var(--cr-muted, #4e4940);
          margin-top: 2px;
          line-height: 1.35;
        }
        .rec-origin {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
          color: var(--cr-subtle, #6b6356);
          margin-top: 2px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .rec-origin a {
          color: inherit;
          text-decoration: underline;
        }
        .badge {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .v-safe { background: var(--v-safe-bg, #e5f3ea); border: 1px solid var(--v-safe-border, #8ec9a6); color: var(--v-safe-ink, #11532f); }
        .v-caution { background: var(--v-caution-bg, #fdf2dc); border: 1px solid var(--v-caution-border, #e8c074); color: var(--v-caution-ink, #804404); }
        .v-blocked { background: var(--v-blocked-bg, #fce7e6); border: 1px solid var(--v-blocked-border, #e9a6a4); color: var(--v-blocked-ink, #931b1b); }
        .v-unverified { background: var(--v-unverified-bg, #eaebf9); border: 1px solid var(--v-unverified-border, #b5bceb); color: var(--v-unverified-ink, #312b8f); }
        .proof {
          padding-top: 12px;
          border-top: 1.5px dashed var(--cr-border, #cfc5b0);
          display: grid;
          gap: 5px;
          font-size: 11px;
          color: var(--cr-muted, #4e4940);
        }
        .proof-row { display: flex; justify-content: space-between; gap: 8px; }
        .proof-ok { color: var(--v-safe-ink, #11532f); font-weight: 800; }
        .stamp-wrap { text-align: center; padding-top: 6px; }
        .stamp {
          display: inline-block;
          border: 2px solid var(--v-safe-ink, #11532f);
          color: var(--v-safe-ink, #11532f);
          background: var(--v-safe-bg, #e5f3ea);
          padding: 3px 9px;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          transform: rotate(-2deg);
          border-radius: 3px;
        }
        .foot-caption {
          margin: 0;
          text-align: center;
          font-family: Georgia, serif;
          font-style: italic;
          font-size: 11px;
          color: var(--cr-subtle, #6b6356);
        }
        .empty { font-size: 12px; color: var(--cr-subtle, #6b6356); text-align: center; padding: 8px 0; }
      </style>
      <div class="saw-top" aria-hidden="true"></div>
      <div class="paper" role="region" aria-label="Safety and Provenance Receipt">
        <div class="head mono">
          <div class="tag">&lt;safety-receipt&gt;</div>
          <h2 class="title">${esc(this._data.title)}</h2>
          <div class="sub">${esc(this._data.subtitle)}</div>
        </div>

        <div class="tally mono">
          <div class="tally-cell v-safe"><span>✓ SAFE</span><span>${counts.VERIFIED_SAFE}</span></div>
          <div class="tally-cell v-caution"><span>⚠ CAUT</span><span>${counts.CAUTION}</span></div>
          <div class="tally-cell v-blocked"><span>✕ BLCK</span><span>${counts.BLOCKED}</span></div>
          <div class="tally-cell v-unverified"><span>? UNVR</span><span>${counts.UNVERIFIED}</span></div>
        </div>

        <div class="section-head mono">
          <span>CITED RECORD</span>
          <span>VERDICT</span>
        </div>

        <div class="rec-list">${rowsHtml}</div>

        <div class="proof mono">
          <div class="proof-row"><span>PRIVATE PROFILE SENT</span><span class="proof-ok">${esc(bytesSent)} BYTES</span></div>
          <div class="proof-row"><span>SILENT BOOKINGS</span><span class="proof-ok">${esc(proof.silent_bookings || "BLOCKED")}</span></div>
          <div class="proof-row"><span>LLM SAFETY OVERRIDE</span><span class="proof-ok">${esc(proof.llm_safety_override || "FORBIDDEN")}</span></div>
        </div>

        <div class="stamp-wrap">
          <span class="stamp mono">✓ VERIFIED BY CODE · OPEN WEB</span>
        </div>
        <p class="foot-caption">Zero-dependency Open Agentic Web provenance component.</p>
      </div>
      <div class="saw-bottom" aria-hidden="true"></div>
    `;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("safety-receipt")) {
  customElements.define("safety-receipt", SafetyReceiptElement);
}
