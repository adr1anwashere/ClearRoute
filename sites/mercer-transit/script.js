// Mercer Metro Access — Deterministic Accessible Transit & Elevator Status Engine.
// Shared by index.html, site-actions.js, site.js, and bridge/bridge-actions.js.
import { initThemeControls } from "./theme-controls.js";

export class App {
  static HUB = {
    name: "Mercer Metro Access",
    station: "Mercer Heights · 42–46 St Access Hub",
    shuttleDepartures: ["15:15", "15:45", "16:15", "16:45"],
    shuttleFareUsd: 3,
  };

  static HOPS = [
    {
      record_id: "TRN-M14-A",
      mode: "low_floor_shuttle",
      route_code: "M14-A",
      exit_label: "EXIT B · MERCER PLAZA",
      title: "M14-A Low-Floor Ramp Shuttle",
      step_free: true,
      ramp_operational: true,
      wheelchair_bays: 2,
      roll_distance_m: 110,
      fare_usd: 3,
      departure_24h: "15:45",
      status: "operational",
      notes: "Low-floor electric shuttle with live automatic ramp and 2 wheelchair securement bays. Boards outside Mercer Modern East Plaza (Exit B) and drops 110m from Linden St. Diner ($3/rider).",
      verified_at: "2026-12-27T13:00:00Z",
    },
    {
      record_id: "TRN-WALK-01",
      mode: "direct_roll",
      route_code: "SURFACE",
      exit_label: "EAST RAMP → LINDEN ST",
      title: "Direct Step-Free Roll along Mercer Ave Curb Cuts",
      step_free: true,
      ramp_operational: true,
      wheelchair_bays: 0,
      roll_distance_m: 680,
      fare_usd: 0,
      departure_24h: "15:35",
      status: "operational",
      notes: "Continuous paved sidewalk with tactile curb cuts from Mercer Modern East Plaza to Linden St. Diner. Total rolling distance is 680m ($0).",
      verified_at: "2026-12-27T13:00:00Z",
    },
    {
      record_id: "TRN-ELV-409",
      mode: "subway",
      route_code: "1/2/4/5",
      exit_label: "EXIT A · STAIRS ONLY",
      title: "Mercer St Subway Station — Northbound Lift EL-409",
      step_free: false,
      ramp_operational: false,
      wheelchair_bays: 0,
      roll_distance_m: 180,
      fare_usd: 2.9,
      departure_24h: "15:42",
      status: "out_of_service",
      notes: "Street-to-platform elevator EL-409 at Exit A is OUT OF SERVICE until Sunday 06:00. Exit A has 28 stairs only. Reroute step-free travelers to surface M14-A Shuttle at Exit B.",
      verified_at: "2026-12-27T13:00:00Z",
    },
  ];

  static checkStepFreeHop(args = {}) {
    const maxRollMeters = Number.isFinite(Number(args.maxRollMeters))
      ? Math.max(50, Number(args.maxRollMeters))
      : 400;
    const partySize = Number.isInteger(args.partySize) && args.partySize >= 1 ? args.partySize : 2;
    const stepFreeRequired = args.stepFreeRequired !== false;
    const customNeeds = Array.isArray(args.customNeeds)
      ? args.customNeeds.map((x) => String(x || "").trim()).filter(Boolean)
      : [];

    const options = App.HOPS.map((hop) => {
      let verdict = "VERIFIED_SAFE";
      let reason = hop.notes;
      if (hop.record_id === "TRN-ELV-409") {
        verdict = stepFreeRequired ? "BLOCKED" : "CAUTION";
        reason = stepFreeRequired
          ? "BLOCKED: Subway elevator EL-409 at Exit A is out of service (28 stairs only). Reroute to M14-A Low-Floor Shuttle at Exit B."
          : "Elevator EL-409 out of service (stairs open).";
      } else if (hop.record_id === "TRN-WALK-01") {
        if (hop.roll_distance_m > maxRollMeters) {
          verdict = "BLOCKED";
          reason = `Direct roll is ${hop.roll_distance_m}m, exceeding your ${maxRollMeters}m limit.`;
        } else {
          verdict = "VERIFIED_SAFE";
          reason = `Direct step-free curb-cut roll (${hop.roll_distance_m}m) fits within your ${maxRollMeters}m limit ($0).`;
        }
      } else if (hop.record_id === "TRN-M14-A") {
        verdict = hop.roll_distance_m <= maxRollMeters ? "VERIFIED_SAFE" : "CAUTION";
        reason = `M14-A Low-Floor Ramp Shuttle operational at Exit B · Mercer Plaza; drops rolling distance from 680m to ${hop.roll_distance_m}m ($${hop.fare_usd * partySize} for ${partySize}).`;
      }
      return {
        record_id: hop.record_id,
        title: hop.title,
        route_code: hop.route_code,
        exit_label: hop.exit_label,
        departure_24h: hop.departure_24h,
        roll_distance_m: hop.roll_distance_m,
        fare_total_usd: Number((hop.fare_usd * partySize).toFixed(2)),
        status: hop.status,
        verdict,
        reason,
      };
    });

    const directOpt = options.find((o) => o.record_id === "TRN-WALK-01");
    const shuttleOpt = options.find((o) => o.record_id === "TRN-M14-A");
    const recommended = directOpt && directOpt.verdict === "VERIFIED_SAFE" ? directOpt : shuttleOpt;

    const alerts = [];
    if (customNeeds.length > 0) {
      alerts.push({
        record_id: "TRN-CUSTOM-GATE",
        verdict: "UNVERIFIED",
        reason: `Unverified custom transit need(s): ${customNeeds.join(", ")}. Confirm directly with Mercer Metro Access dispatch.`,
      });
    }

    return {
      ok: true,
      source_origin: typeof window !== "undefined" ? window.location.origin : "https://clearroute-mercer-transit.pages.dev",
      hub: App.HUB,
      query: { maxRollMeters, partySize, stepFreeRequired, customNeeds },
      recommended,
      options,
      alerts,
    };
  }

  constructor() {
    this.version = 1;
    this.rollLimit = 400;
    this.requests = [];
  }

  getState(args = {}) {
    const hasRoll = args.maxRollMeters !== undefined;
    const effective = hasRoll ? args : { ...args, maxRollMeters: this.rollLimit };
    return {
      ...App.checkStepFreeHop(effective),
      stateVersion: this.version,
      rampRequests: this.requests.map((r) => ({ ...r })),
    };
  }

  checkRampRequest(args = {}) {
    const riderName = typeof args.riderName === "string" ? args.riderName.trim() : "";
    const departureTime = typeof args.departureTime === "string" ? args.departureTime.trim() : "";
    const mobilityDevice = typeof args.mobilityDevice === "string" ? args.mobilityDevice.trim() : "power_wheelchair";
    const partySize = Number.isInteger(args.partySize) ? args.partySize : 2;

    if (!riderName) {
      return { ok: false, field: "riderName", reason: "Provide a rider name for the M14-A ramp boarding notice." };
    }
    if (!App.HUB.shuttleDepartures.includes(departureTime)) {
      return { ok: false, field: "departureTime", reason: `Departure must be one of: ${App.HUB.shuttleDepartures.join(", ")}.` };
    }
    if (args.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Transit state changed (expected ${args.expectedVersion}, current is ${this.version}). Call website_check_step_free_hop again first.`,
      };
    }

    return {
      ok: true,
      riderName,
      departureTime,
      mobilityDevice,
      partySize,
      stopLabel: "EXIT B · Mercer Modern East Plaza → Linden St Stop (110m roll)",
      fareTotalUsd: App.HUB.shuttleFareUsd * partySize,
    };
  }

  requestRampAssistance(args = {}) {
    const check = this.checkRampRequest(args);
    if (!check.ok) return check;
    this.version += 1;
    const req = {
      noticeId: `TRN-${700 + this.requests.length + 1}`,
      riderName: check.riderName,
      departureTime: check.departureTime,
      mobilityDevice: check.mobilityDevice,
      partySize: check.partySize,
      stopLabel: check.stopLabel,
      fareTotalUsd: check.fareTotalUsd,
      demo: true,
    };
    this.requests.push(req);
    this.renderRequests();
    return { ok: true, stateVersion: this.version, rampNotice: req };
  }

  renderHopRecommendation() {
    if (typeof document === "undefined") return;
    const readout = document.querySelector("#transit-roll-readout");
    const box = document.querySelector("#hop-recommendation");
    if (readout) readout.textContent = `${this.rollLimit}m`;
    if (!box) return;
    const res = App.checkStepFreeHop({ maxRollMeters: this.rollLimit, partySize: 2, stepFreeRequired: true });
    const rec = res.recommended;
    box.innerHTML = `
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: center;">
        <div>
          <span class="sg-exit-badge">${rec.exit_label}</span>
          <strong style="margin-left: 8px;">${rec.title}</strong>
        </div>
        <span class="v-badge v-safe">✓ RECOMMENDED (${rec.roll_distance_m}m · $${rec.fare_total_usd})</span>
      </div>
      <p style="margin: 8px 0 0; font-size: 0.86rem; color: #cbd5e1;">${rec.reason}</p>
    `;
  }

  renderRequests() {
    if (typeof document === "undefined") return;
    const el = document.querySelector("#ramp-requests-list");
    if (!el) return;
    if (this.requests.length === 0) {
      el.innerHTML = `<p class="cr-muted">No simulated M14-A boarding notices yet in this browser tab.</p>`;
      return;
    }
    el.innerHTML = this.requests
      .map(
        (r) => `
      <div class="req-item">
        <strong>${r.noticeId}</strong> · ${r.riderName} · M14-A at ${r.departureTime} (${r.mobilityDevice}, ${r.partySize} riders, $${r.fareTotalUsd})
        <div class="cr-muted">${r.stopLabel}</div>
      </div>`
      )
      .join("");
  }

  mountPageControls() {
    if (typeof document === "undefined") return;
    initThemeControls();
    this.renderHopRecommendation();
    this.renderRequests();

    const slider = document.querySelector("#transit-roll-slider");
    if (slider) {
      slider.addEventListener("input", () => {
        this.rollLimit = Number(slider.value);
        this.renderHopRecommendation();
      });
    }

    const form = document.querySelector("#ramp-form");
    const feedback = document.querySelector("#ramp-feedback");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const res = this.requestRampAssistance({
          riderName: String(fd.get("riderName") || ""),
          departureTime: String(fd.get("departureTime") || "15:45"),
          mobilityDevice: String(fd.get("mobilityDevice") || "power_wheelchair"),
          partySize: Number(fd.get("partySize") || 2),
          expectedVersion: this.version,
        });
        if (feedback) {
          feedback.textContent = res.ok
            ? `Demo boarding notice ${res.rampNotice.noticeId} logged for M14-A at ${res.rampNotice.departureTime}.`
            : res.reason;
        }
      });
    }
  }
}

App.page = new App();
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.mountPageControls());
  } else {
    App.page.mountPageControls();
  }
}
