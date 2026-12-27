// Mercer Modern Museum — Page logic & deterministic accessibility records.
// Shared by index.html, site-actions.js, site.js, and bridge/bridge-actions.js.
import { initThemeControls } from "./theme-controls.js";

export class App {
  static VENUE = {
    name: "Mercer Modern Museum",
    address: "412 Mercer Avenue, Mercer Heights, NY",
    hours: "Daily 10:00 – 18:00",
    admissionStandardUsd: 18,
    companionTicketUsd: 0,
    timeSlots: ["10:30", "13:30", "15:00", "16:30"],
  };

  static RECORDS = [
    {
      record_id: "MUS-ENT-01",
      category: "entrance",
      title: "East Step-Free Ramp Entrance (Mercer Plaza)",
      step_free: true,
      door_width_cm: 108,
      automatic_door: true,
      notes: "Zero-step glass entrance on East Mercer Plaza, 110m from M14-A Shuttle stop. Main front colonnade has 6 stone stairs.",
      verdict_default: "VERIFIED_SAFE",
      verified_at: "2026-12-27T09:00:00Z",
    },
    {
      record_id: "MUS-ELV-02",
      category: "elevator",
      title: "South Gallery Floor 2 Elevator",
      step_free: true,
      maintenance_start_24h: "16:00",
      maintenance_day: "Saturday",
      notes: "Scheduled inspection closes Floor 2 lift at 16:00 Saturday. Guests needing step-free Floor 2 access must visit before 16:00 (13:30 slot recommended).",
      verdict_default: "CAUTION",
      verified_at: "2026-12-27T09:00:00Z",
    },
    {
      record_id: "MUS-PASS-03",
      category: "restroom_and_companion",
      title: "Free Companion Pass & Accessible Restrooms",
      step_free: true,
      restroom_door_width_cm: 96,
      companion_free: true,
      notes: "Caregivers and companions enter free ($18 total for 2 guests). Single-user accessible restrooms on Floors 1 and 2.",
      verdict_default: "VERIFIED_SAFE",
      verified_at: "2026-12-27T09:00:00Z",
    },
    {
      record_id: "MUS-SEN-04",
      category: "sensory_and_charging",
      title: "Sensory Quiet Room 1B & Power-Chair Charging",
      step_free: true,
      quiet_room: true,
      power_chair_outlets: 2,
      notes: "Low-light, low-noise rest alcove on Floor 1 with two 120V charging outlets.",
      verdict_default: "VERIFIED_SAFE",
      verified_at: "2026-12-27T09:00:00Z",
    },
  ];

  static certifiedTopics() {
    return ["wheelchair", "crutches", "step_free", "elevator", "accessible_restroom", "companion_pass", "quiet_room", "power_chair_charging"];
  }

  static checkAccessRecords(args = {}) {
    const requestedTime = typeof args.requestedTime === "string" ? args.requestedTime.trim() : "";
    const customNeeds = Array.isArray(args.customNeeds) ? args.customNeeds.map((x) => String(x).trim()).filter(Boolean) : [];
    const elevatorAffected = requestedTime && requestedTime >= "16:00";

    const alerts = [];
    if (elevatorAffected) {
      alerts.push({
        record_id: "MUS-ELV-02",
        verdict: "BLOCKED",
        reason: `Requested time ${requestedTime} is at or after 16:00 when South Gallery Floor 2 elevator closes for maintenance. Choose a slot before 16:00 (e.g. 13:30).`,
      });
    } else {
      alerts.push({
        record_id: "MUS-ELV-02",
        verdict: "CAUTION",
        reason: "South Gallery Floor 2 elevator closes at 16:00 Saturday. Finish Floor 2 exhibits by 15:45; enter via East Step-Free Ramp (MUS-ENT-01).",
      });
    }

    const unverifiedNeeds = customNeeds.filter((need) => !App.certifiedTopics().includes(need.toLowerCase()));
    if (unverifiedNeeds.length > 0) {
      alerts.push({
        record_id: "MUS-CUSTOM-CHECK",
        verdict: "UNVERIFIED",
        reason: `Unverified custom need(s): ${unverifiedNeeds.join(", ")}. Mercer Modern Museum has not certified these in its published records — confirm directly with visitor services.`,
      });
    }

    return {
      ok: true,
      source_origin: typeof window !== "undefined" ? window.location.origin : "mercer-museum",
      venue: App.VENUE,
      records: App.RECORDS,
      alerts,
      overall_verdict: elevatorAffected ? "BLOCKED" : (unverifiedNeeds.length > 0 ? "UNVERIFIED" : "CAUTION"),
    };
  }

  constructor() {
    this.version = 1;
    this.holds = [];
  }

  getState(args = {}) {
    return {
      ...App.checkAccessRecords(args),
      stateVersion: this.version,
      holds: this.holds.map((h) => ({ ...h })),
    };
  }

  checkHold(args = {}) {
    const guestName = typeof args.guestName === "string" ? args.guestName.trim() : "";
    const timeSlot = typeof args.timeSlot === "string" ? args.timeSlot.trim() : "";
    const companionPass = Boolean(args.companionPass);
    const guests = companionPass ? 2 : (Number.isInteger(args.guests) ? args.guests : 1);

    if (!guestName) {
      return { ok: false, field: "guestName", reason: "Please provide a guest name for the timed-entry hold." };
    }
    if (!App.VENUE.timeSlots.includes(timeSlot)) {
      return {
        ok: false,
        field: "timeSlot",
        reason: `Time slot must be one of: ${App.VENUE.timeSlots.join(", ")}.`,
      };
    }
    if (args.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Museum state changed (expected version ${args.expectedVersion}, current is ${this.version}). Read access state again before holding.`,
      };
    }

    const totalUsd = companionPass
      ? App.VENUE.admissionStandardUsd
      : App.VENUE.admissionStandardUsd * guests;
    const elevatorNote = timeSlot >= "16:00"
      ? "WARNING: Floor 2 South Gallery elevator closes at 16:00 (MUS-ELV-02)."
      : "Full step-free access via East Ramp (MUS-ENT-01) before 16:00 elevator cutoff.";

    return {
      ok: true,
      guestName,
      timeSlot,
      guests,
      companionPass,
      totalUsd,
      entrance: "East Step-Free Ramp (MUS-ENT-01)",
      elevatorNote,
    };
  }

  holdTimedEntry(args = {}) {
    const check = this.checkHold(args);
    if (!check.ok) {
      return check;
    }
    this.version += 1;
    const hold = {
      holdCode: `MM-${400 + this.holds.length + 1}`,
      guestName: check.guestName,
      timeSlot: check.timeSlot,
      guests: check.guests,
      companionPass: check.companionPass,
      totalUsd: check.totalUsd,
      entrance: check.entrance,
      elevatorNote: check.elevatorNote,
      demo: true,
    };
    this.holds.push(hold);
    this.renderHolds();
    return {
      ok: true,
      stateVersion: this.version,
      hold,
    };
  }

  renderHolds() {
    if (typeof document === "undefined") {
      return;
    }
    const list = document.querySelector("#holds-list");
    if (!list) {
      return;
    }
    if (this.holds.length === 0) {
      list.innerHTML = `<p class="muted">No demo timed-entry holds yet in this browser tab.</p>`;
      return;
    }
    list.innerHTML = this.holds
      .map(
        (h) => `
      <div class="hold-item">
        <strong>${h.holdCode}</strong> · ${h.guestName} · Saturday ${h.timeSlot}
        (${h.guests} guest${h.guests > 1 ? "s" : ""}, $${h.totalUsd}${h.companionPass ? " with free companion pass" : ""})
        <div class="muted">${h.entrance} — ${h.elevatorNote}</div>
      </div>`
      )
      .join("");
  }

  mountPageControls() {
    if (typeof document === "undefined") {
      return;
    }
    initThemeControls();
    this.renderHolds();

    document.querySelectorAll("[data-banner]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = App.RECORDS.find((r) => r.record_id === btn.dataset.banner);
        if (!rec) return;
        document.querySelectorAll("[data-banner]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        const idEl = document.querySelector("#mus-detail-id");
        const badgeEl = document.querySelector("#mus-detail-badge");
        const titleEl = document.querySelector("#mus-detail-title");
        const bodyEl = document.querySelector("#mus-detail-body");
        if (idEl) idEl.textContent = rec.record_id;
        if (titleEl) titleEl.textContent = rec.title;
        if (bodyEl) bodyEl.textContent = rec.notes;
        if (badgeEl) {
          const isCaution = rec.verdict_default === "CAUTION";
          badgeEl.className = `v-badge ${isCaution ? "v-caution" : "v-safe"}`;
          badgeEl.textContent = isCaution ? "⚠ CAUTION" : "✓ VERIFIED SAFE";
        }
      });
    });

    const form = document.querySelector("#hold-form");
    const feedback = document.querySelector("#hold-feedback");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const fd = new FormData(form);
        const result = this.holdTimedEntry({
          guestName: String(fd.get("guestName") || ""),
          timeSlot: String(fd.get("timeSlot") || "13:30"),
          companionPass: fd.get("companionPass") === "on",
          expectedVersion: this.version,
        });
        if (feedback) {
          feedback.textContent = result.ok
            ? `Demo hold ${result.hold.holdCode} created for ${result.hold.timeSlot} ($${result.hold.totalUsd}).`
            : result.reason;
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
