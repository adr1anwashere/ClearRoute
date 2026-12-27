// ClearRoute Hub — Minimal Steel Thread (Phase 1)
// Manages browser-local Private Accessibility & Allergy Profile (0B sent raw to peers)
// and confirm-gated local itinerary saving.

export class App {
  static STORAGE_KEY = "clearroute_profile_v1";

  static DEFAULT_PROFILE = {
    mobility: ["wheelchair", "step_free", "accessible_restroom"],
    maxRollMeters: 400,
    allergies: ["peanuts", "sesame"],
    strictCrossContam: true,
    customNeeds: [],
    budgetUsd: 80,
    companionPass: true,
  };

  static PARTNERS = [
    {
      name: "Mercer Modern Museum",
      networkUrl: "https://clearroute-mercer-museum.pages.dev/mercer_museum",
      pageUrl: "https://clearroute-mercer-museum.pages.dev/",
      role: "Verified physical access, Saturday elevator cutoff, free companion passes",
    },
  ];

  constructor() {
    this.version = 1;
    this.profile = this.loadProfile();
    this.savedPlans = [];
  }

  loadProfile() {
    if (typeof localStorage === "undefined") {
      return structuredClone(App.DEFAULT_PROFILE);
    }
    try {
      const raw = localStorage.getItem(App.STORAGE_KEY);
      if (!raw) {
        return structuredClone(App.DEFAULT_PROFILE);
      }
      return { ...structuredClone(App.DEFAULT_PROFILE), ...JSON.parse(raw) };
    } catch {
      return structuredClone(App.DEFAULT_PROFILE);
    }
  }

  persistProfile() {
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(App.STORAGE_KEY, JSON.stringify(this.profile));
      } catch {
        // Ignore storage quota errors in private browsing.
      }
    }
  }

  getLocalProfile() {
    return {
      ok: true,
      privacy_boundary: "browser-local-only; do NOT send raw personal notes or identity to partner sites",
      stateVersion: this.version,
      profile: {
        mobility: [...this.profile.mobility],
        maxRollMeters: this.profile.maxRollMeters,
        allergies: [...this.profile.allergies],
        strictCrossContam: this.profile.strictCrossContam,
        customNeeds: [...this.profile.customNeeds],
        budgetUsd: this.profile.budgetUsd,
        companionPass: this.profile.companionPass,
      },
      partners: App.PARTNERS,
      savedPlansCount: this.savedPlans.length,
    };
  }

  checkSavePlan(args = {}) {
    const title = typeof args.title === "string" ? args.title.trim() : "";
    const summary = typeof args.summary === "string" ? args.summary.trim() : "";
    const citedRecords = Array.isArray(args.citedRecords)
      ? args.citedRecords.map((r) => String(r).trim()).filter(Boolean)
      : [];

    if (!title) {
      return { ok: false, field: "title", reason: "Provide a short title for the outing plan." };
    }
    if (!summary) {
      return { ok: false, field: "summary", reason: "Provide a summary of the verified itinerary." };
    }
    if (args.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Profile state changed (expected ${args.expectedVersion}, current is ${this.version}). Call website_get_local_profile again first.`,
      };
    }
    return { ok: true, title, summary, citedRecords };
  }

  saveItineraryPlan(args = {}) {
    const check = this.checkSavePlan(args);
    if (!check.ok) {
      return check;
    }
    this.version += 1;
    const plan = {
      planId: `CR-${100 + this.savedPlans.length + 1}`,
      title: check.title,
      summary: check.summary,
      citedRecords: check.citedRecords,
      savedAt: new Date().toISOString(),
    };
    this.savedPlans.push(plan);
    this.renderSavedPlans();
    return { ok: true, stateVersion: this.version, plan };
  }

  renderProfileSummary() {
    if (typeof document === "undefined") {
      return;
    }
    const el = document.querySelector("#profile-readout");
    if (!el) {
      return;
    }
    el.innerHTML = `
      <div><strong>Mobility:</strong> ${this.profile.mobility.join(", ") || "None"} (max ${this.profile.maxRollMeters}m roll)</div>
      <div><strong>Allergies:</strong> ${this.profile.allergies.join(", ") || "None"} · Strict shared fryer: <strong>${this.profile.strictCrossContam ? "ON" : "OFF"}</strong></div>
      <div><strong>Custom "Other" (triggers UNVERIFIED if uncertified):</strong> ${this.profile.customNeeds.join(", ") || "None"}</div>
      <div><strong>Budget:</strong> $${this.profile.budgetUsd} · Companion pass: ${this.profile.companionPass ? "Yes" : "No"}</div>
    `;
  }

  renderSavedPlans() {
    if (typeof document === "undefined") {
      return;
    }
    const el = document.querySelector("#saved-plans");
    if (!el) {
      return;
    }
    if (this.savedPlans.length === 0) {
      el.innerHTML = `<p class="muted">No saved itinerary plans in this browser yet.</p>`;
      return;
    }
    el.innerHTML = this.savedPlans
      .map(
        (p) => `
      <article class="plan-card">
        <strong>${p.planId} · ${p.title}</strong>
        <p>${p.summary}</p>
        <div class="mono muted">Cited records: ${p.citedRecords.join(", ") || "None"}</div>
      </article>`
      )
      .join("");
  }

  mountPageControls() {
    if (typeof document === "undefined") {
      return;
    }
    this.renderProfileSummary();
    this.renderSavedPlans();

    const customForm = document.querySelector("#custom-need-form");
    const customInput = document.querySelector("#custom-need-input");
    if (customForm && customInput) {
      customForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const val = customInput.value.trim();
        if (val && !this.profile.customNeeds.includes(val)) {
          this.profile.customNeeds.push(val);
          this.version += 1;
          this.persistProfile();
          this.renderProfileSummary();
        }
        customInput.value = "";
      });
    }

    const clearBtn = document.querySelector("#clear-custom-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        this.profile.customNeeds = [];
        this.version += 1;
        this.persistProfile();
        this.renderProfileSummary();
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
