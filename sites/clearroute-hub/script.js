// ClearRoute Hub — Flagship Accessible & Allergy-Safe Outing Coordinator (Phase 5)
// Connects browser-local Private Profile, deterministic safety-engine.js,
// reusable <safety-receipt> Web Component, and 3 live Mercer Heights peer sites.

import { initThemeControls } from "./theme-controls.js";
import { MUSEUM_DATA, DINER_DATA, TRANSIT_DATA, ORIGINS } from "./mercer-heights.js";
import { planSaturdayItinerary, VERDICTS } from "./safety-engine.js";
import "./safety-receipt.js";

const MOBILITY_OPTIONS = [
  { id: "wheelchair", label: "Power Wheelchair" },
  { id: "crutches", label: "Crutches / Cane" },
  { id: "step_free", label: "Step-Free Only" },
  { id: "accessible_restroom", label: "Accessible Restroom" },
];

const ALLERGY_OPTIONS = [
  { id: "peanuts", label: "Peanuts" },
  { id: "tree_nuts", label: "Tree Nuts" },
  { id: "sesame", label: "Sesame" },
  { id: "shellfish", label: "Shellfish" },
  { id: "dairy", label: "Dairy" },
  { id: "gluten", label: "Gluten" },
];

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadgeHTML(verdict) {
  if (verdict === VERDICTS.VERIFIED_SAFE) return `<span class="v-badge v-safe">✓ SAFE</span>`;
  if (verdict === VERDICTS.CAUTION) return `<span class="v-badge v-caution">⚠ CAUTION</span>`;
  if (verdict === VERDICTS.BLOCKED) return `<span class="v-badge v-blocked">✕ BLOCKED</span>`;
  return `<span class="v-badge v-unverified">? UNVERIFIED</span>`;
}

export class App {
  static STORAGE_KEY = "clearroute_profile_v2";

  static DEFAULT_PROFILE = {
    mobility: ["wheelchair", "step_free", "accessible_restroom"],
    maxRollMeters: 400,
    allergies: ["peanuts", "sesame"],
    strictCrossContam: true,
    customNeeds: [],
    budgetUsd: 80,
    companionPass: true,
    partySize: 2,
  };

  static PARTNERS = [
    {
      name: "Mercer Modern Museum",
      networkUrl: `${ORIGINS.museum}/mercer_museum`,
      pageUrl: `${ORIGINS.museum}/`,
      role: "Verified physical access, Saturday 16:00 elevator cutoff, free companion passes, Quiet Room 1B",
    },
    {
      name: "Linden St. Diner",
      networkUrl: `${ORIGINS.diner}/linden_diner`,
      pageUrl: `${ORIGINS.diner}/`,
      role: "Transparent allergen & shared-fryer protocol (Station A vs. Fryer #2), step-free corner booths",
    },
    {
      name: "Mercer Metro Access",
      networkUrl: `${ORIGINS.transit}/mercer_transit`,
      pageUrl: `${ORIGINS.transit}/`,
      role: "Subway Exit A lift outage alerts (EL-409), Exit B M14-A Low-Floor Ramp Shuttle, rolling distances",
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
      if (!raw) return structuredClone(App.DEFAULT_PROFILE);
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
        // Ignore private-browsing quota errors.
      }
    }
  }

  getLocalProfile() {
    return {
      ok: true,
      privacy_boundary: "browser-local-only; never send raw personal notes or identity to partner sites",
      stateVersion: this.version,
      profile: {
        mobility: [...this.profile.mobility],
        maxRollMeters: this.profile.maxRollMeters,
        allergies: [...this.profile.allergies],
        strictCrossContam: this.profile.strictCrossContam,
        customNeeds: [...this.profile.customNeeds],
        budgetUsd: this.profile.budgetUsd,
        companionPass: this.profile.companionPass,
        partySize: this.profile.partySize,
      },
      partners: App.PARTNERS,
      savedPlansCount: this.savedPlans.length,
    };
  }

  evaluateCurrentPlan() {
    const plan = planSaturdayItinerary(
      { museumData: MUSEUM_DATA, dinerData: DINER_DATA, transitData: TRANSIT_DATA },
      this.profile
    );
    return {
      ok: true,
      stateVersion: this.version,
      schedule_summary: {
        stop_1: `13:30–15:30 Mercer Modern Museum (East Ramp MUS-ENT-01; before 16:00 lift maint. MUS-ELV-02; $${plan.budget.museumUsd})`,
        stop_2:
          plan.transit.recommended?.record_id === "TRN-M14-A"
            ? `15:45 M14-A Low-Floor Shuttle at Exit B (TRN-M14-A; 110m roll; $${plan.budget.transitUsd})`
            : `15:35 Direct Step-Free Roll (TRN-WALK-01; 680m; $0)`,
        stop_3: `16:15–17:45 Linden St. Diner (${plan.diner.recommendedDish?.title || "No safe dish"} · ${plan.diner.recommendedDish?.record_id || "NONE"}; $${plan.budget.dinnerUsd})`,
      },
      traps_caught: plan.trapsCaught,
      budget: plan.budget,
      receipt: plan.receipt,
    };
  }

  checkSavePlan(args = {}) {
    const title = typeof args.title === "string" ? args.title.trim() : "";
    const summary = typeof args.summary === "string" ? args.summary.trim() : "";
    const citedRecords = Array.isArray(args.citedRecords)
      ? args.citedRecords.map((r) => String(r).trim()).filter(Boolean)
      : [];
    if (!title) return { ok: false, field: "title", reason: "Provide a short title for the outing plan." };
    if (!summary) return { ok: false, field: "summary", reason: "Provide a summary of the verified itinerary." };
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
    if (!check.ok) return check;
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

  renderAll() {
    if (typeof document === "undefined") return;
    const plan = planSaturdayItinerary(
      { museumData: MUSEUM_DATA, dinerData: DINER_DATA, transitData: TRANSIT_DATA },
      this.profile
    );

    // 1. Mobility pills
    const mobEl = document.querySelector("#mobility-pills");
    if (mobEl) {
      mobEl.innerHTML = MOBILITY_OPTIONS.map((opt) => {
        const active = this.profile.mobility.includes(opt.id);
        return `<button type="button" class="ed-pill ${active ? "active-ink" : ""}" data-mob="${opt.id}" aria-pressed="${active}">
          ${active ? "✓ " : ""}${opt.label}
        </button>`;
      }).join("");
    }

    // 2. Allergy pills
    const allEl = document.querySelector("#allergy-pills");
    if (allEl) {
      allEl.innerHTML = ALLERGY_OPTIONS.map((opt) => {
        const active = this.profile.allergies.includes(opt.id);
        return `<button type="button" class="ed-pill ${active ? "active-blocked" : ""}" data-allergy="${opt.id}" aria-pressed="${active}">
          ${active ? "✕ " : ""}${opt.label}
        </button>`;
      }).join("");
    }

    // 3. Custom "Other" tags
    const tagsEl = document.querySelector("#custom-tags");
    if (tagsEl) {
      tagsEl.innerHTML =
        this.profile.customNeeds.length === 0
          ? `<span class="cr-serif cr-subtle" style="font-style: italic; font-size: 0.78rem;">No custom items added yet.</span>`
          : this.profile.customNeeds
              .map(
                (item, idx) => `
              <span class="v-badge v-unverified" style="border-radius: 4px;">
                ? ${esc(item)}
                <button type="button" data-remove-custom="${idx}" aria-label="Remove ${esc(item)}"
                  style="background: transparent; border: 0; color: inherit; font-weight: 900; cursor: pointer; padding: 0 2px;">×</button>
              </span>`
              )
              .join("");
    }

    // 4. Sliders & switches
    const rollSlider = document.querySelector("#roll-slider");
    const rollReadout = document.querySelector("#roll-readout");
    if (rollSlider) rollSlider.value = String(this.profile.maxRollMeters);
    if (rollReadout) rollReadout.textContent = `${this.profile.maxRollMeters}m`;

    const budgetSlider = document.querySelector("#budget-slider");
    const budgetReadout = document.querySelector("#budget-readout");
    if (budgetSlider) budgetSlider.value = String(this.profile.budgetUsd);
    if (budgetReadout) budgetReadout.textContent = `$${this.profile.budgetUsd}`;

    const strictBtn = document.querySelector("#toggle-strict-fryer");
    if (strictBtn) strictBtn.setAttribute("aria-checked", String(this.profile.strictCrossContam));

    const compBtn = document.querySelector("#toggle-companion");
    if (compBtn) compBtn.setAttribute("aria-checked", String(this.profile.companionPass));

    // 5. Editor's Safety Notes (Traps Caught)
    const trapsCount = document.querySelector("#traps-count");
    const trapsList = document.querySelector("#traps-list");
    if (trapsCount) trapsCount.textContent = `${plan.trapsCaught.length} noted`;
    if (trapsList) {
      trapsList.innerHTML = plan.trapsCaught
        .map(
          (t) => `
        <div class="trap-row">
          <div>
            <strong>${esc(t.title)}:</strong> ${esc(t.detail)}
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0;">
            ${verdictBadgeHTML(t.verdict)}
            <span class="cr-mono cr-subtle" style="font-size: 0.7rem;">${esc(t.record_id)}</span>
          </div>
        </div>`
        )
        .join("");
    }

    // 6. Budget header
    const budgetSum = document.querySelector("#budget-summary");
    const budgetStat = document.querySelector("#budget-status");
    if (budgetSum) budgetSum.textContent = `$${plan.budget.totalUsd} / $${plan.budget.limitUsd}`;
    if (budgetStat) {
      budgetStat.textContent = plan.budget.withinBudget
        ? `$${plan.budget.deltaUsd} under budget`
        : `Over budget by $${Math.abs(plan.budget.deltaUsd)}`;
      budgetStat.style.color = plan.budget.withinBudget ? "var(--v-safe-ink)" : "var(--v-blocked-ink)";
    }

    // 7. Curated Saturday Itinerary
    const itinEl = document.querySelector("#itinerary-steps");
    if (itinEl) {
      const recDish = plan.diner.recommendedDish;
      const useShuttle = plan.transit.recommended?.record_id === "TRN-M14-A";
      itinEl.innerHTML = `
        <article class="stop-card">
          <div class="smith-stripe-mini"></div>
          <div class="stop-grid">
            <div class="stop-time cr-mono">
              <div style="color: var(--cr-accent);">13:30 – 15:30</div>
              <div class="cr-subtle" style="font-size: 0.72rem;">STOP 01 · ART</div>
            </div>
            <div class="stop-body">
              <div class="stop-head">
                <h3 class="cr-serif">✳ Mercer Modern Museum</h3>
                ${verdictBadgeHTML(plan.museum.overall_verdict)}
              </div>
              <p class="cr-muted">Enter via <strong>East Step-Free Ramp</strong> (108cm doors, MUS-ENT-01). Finish Floor 2 before 16:00 lift maintenance (MUS-ELV-02). Quiet Room 1B on Floor 1.</p>
              <div class="stop-foot">
                <span class="cr-mono"><strong>$${plan.budget.museumUsd}</strong> ${this.profile.companionPass ? "(Free companion pass)" : "(2 standard tickets)"}</span>
                <a class="ed-link-btn" href="${ORIGINS.museum}/" target="_blank" rel="noopener noreferrer">Open Museum Peer →</a>
              </div>
            </div>
          </div>
        </article>

        ${
          useShuttle
            ? `
        <article class="mta-mini-stop">
          <div class="mta-mini-rule"></div>
          <div class="stop-head">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span class="mta-dot">M</span>
              <strong class="cr-mono" style="font-size: 0.8rem;">15:45 · M14-A LOW-FLOOR SHUTTLE</strong>
              <span class="sg-exit-mini">EXIT B · LIFT</span>
            </div>
            <span class="v-badge v-safe" style="background: rgba(6,78,59,0.9); color: #86efac; border-color: #22c55e;">✓ RAMP LIVE</span>
          </div>
          <p style="margin: 8px 0 6px; font-size: 0.84rem; color: #cbd5e1;">
            Bypassed broken Exit A subway lift EL-409 &amp; 680m roll → drops <strong>110m</strong> from Linden St. Diner (<strong>$${plan.budget.transitUsd}</strong> for ${this.profile.partySize}).
          </p>
          <a href="${ORIGINS.transit}/" target="_blank" rel="noopener noreferrer" class="cr-mono" style="font-size: 0.76rem; color: #fde68a;">Open Mercer Metro Access Peer →</a>
        </article>`
            : `
        <article class="stop-card" style="border-left: 4px solid #0b6b64; padding: 14px 16px;">
          <div class="stop-head">
            <div class="cr-mono" style="font-size: 0.82rem;"><strong>15:35 · DIRECT STEP-FREE ROLL (680m)</strong> · Within ${this.profile.maxRollMeters}m limit ($0)</div>
            ${verdictBadgeHTML(VERDICTS.VERIFIED_SAFE)}
          </div>
        </article>`
        }

        <article class="stop-card">
          <div class="diner-stripe-mini"></div>
          <div class="stop-grid">
            <div class="stop-time cr-mono">
              <div style="color: var(--cr-accent);">16:15 – 17:45</div>
              <div class="cr-subtle" style="font-size: 0.72rem;">STOP 02 · DINER</div>
            </div>
            <div class="stop-body">
              <div class="stop-head">
                <h3 class="cr-serif">Linden St. Diner <span class="cr-mono cr-subtle" style="font-size: 0.74rem;">EST. 1975</span></h3>
                ${verdictBadgeHTML(plan.diner.overall_verdict)}
              </div>
              <p class="cr-muted">
                ${
                  recDish
                    ? `Recommended: <strong>${esc(recDish.title)}</strong> (${esc(recDish.record_id)} · ${esc(recDish.reasons[0])}). Accessible green-vinyl corner table (74cm clearance, KIT-ACC-01).`
                    : `No safe dish matches current strict allergy filter — verify options directly on Linden St. Diner.`
                }
              </p>
              <div class="stop-foot">
                <span class="cr-mono"><strong>$${plan.budget.dinnerUsd}</strong> (${this.profile.partySize} plates)</span>
                <a class="ed-link-btn" href="${ORIGINS.diner}/" target="_blank" rel="noopener noreferrer">Open Diner Peer →</a>
              </div>
            </div>
          </div>
        </article>
      `;
    }

    // 8. Live Deterministic Kitchen Ledger
    const matrixEl = document.querySelector("#dish-matrix");
    if (matrixEl) {
      matrixEl.innerHTML = plan.diner.dishes
        .slice(0, 4)
        .map(
          (d) => `
        <article class="ledger-dish">
          <div class="stop-head">
            <strong class="cr-serif" style="font-size: 0.94rem;">${esc(d.title)}</strong>
            <span class="cr-mono" style="font-weight: 800; font-size: 0.82rem;">$${d.price_usd}</span>
          </div>
          <div style="margin: 6px 0;">${verdictBadgeHTML(d.verdict)}</div>
          <p class="cr-muted" style="margin: 0 0 6px; font-size: 0.8rem;">${esc(d.reasons[0])}</p>
          <div class="cr-mono cr-subtle" style="font-size: 0.7rem;">${esc(d.record_id)} · ${esc(d.prep_station)}</div>
        </article>`
        )
        .join("");
    }

    // 9. Reusable <safety-receipt> Web Component
    const receiptEl = document.querySelector("#live-safety-receipt");
    if (receiptEl) {
      receiptEl.data = {
        title: "CLEARROUTE PROVENANCE",
        subtitle: "MERCER HEIGHTS · MVP 0.3",
        privacyProof: plan.receipt.privacy_proof,
        records: plan.receipt.records,
      };
    }

    this.renderSavedPlans();
  }

  renderSavedPlans() {
    if (typeof document === "undefined") return;
    const el = document.querySelector("#saved-plans");
    if (!el) return;
    if (this.savedPlans.length === 0) {
      el.innerHTML = `<p class="cr-muted" style="margin: 0;">No saved itinerary plans yet — ask ClearRoute to save your verified plan or click "Save Verified Plan" below.</p>`;
      return;
    }
    el.innerHTML = this.savedPlans
      .map(
        (p) => `
      <article class="saved-card">
        <strong>${esc(p.planId)} · ${esc(p.title)}</strong>
        <p class="cr-muted" style="margin: 4px 0;">${esc(p.summary)}</p>
        <div class="cr-mono cr-subtle" style="font-size: 0.74rem;">Cited records: ${esc(p.citedRecords.join(", ") || "None")}</div>
      </article>`
      )
      .join("");
  }

  sendPromptToAssistant(text) {
    const input = document.querySelector("#ns-input");
    const sendBtn = document.querySelector("#ns-send") || document.querySelector('#agent-app button[type="submit"]');
    const section = document.querySelector("#assistant");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    if (input) {
      input.value = text;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      if (sendBtn && !sendBtn.disabled) {
        sendBtn.click();
      }
    }
  }

  mountPageControls() {
    if (typeof document === "undefined") return;
    initThemeControls();
    this.renderAll();

    document.addEventListener("click", (e) => {
      const mobBtn = e.target.closest("[data-mob]");
      if (mobBtn) {
        const id = mobBtn.dataset.mob;
        const idx = this.profile.mobility.indexOf(id);
        if (idx >= 0) this.profile.mobility.splice(idx, 1);
        else this.profile.mobility.push(id);
        this.version += 1;
        this.persistProfile();
        this.renderAll();
        return;
      }

      const allBtn = e.target.closest("[data-allergy]");
      if (allBtn) {
        const id = allBtn.dataset.allergy;
        const idx = this.profile.allergies.indexOf(id);
        if (idx >= 0) this.profile.allergies.splice(idx, 1);
        else this.profile.allergies.push(id);
        this.version += 1;
        this.persistProfile();
        this.renderAll();
        return;
      }

      const rmCustom = e.target.closest("[data-remove-custom]");
      if (rmCustom) {
        this.profile.customNeeds.splice(Number(rmCustom.dataset.removeCustom), 1);
        this.version += 1;
        this.persistProfile();
        this.renderAll();
        return;
      }

      const demoBtn = e.target.closest("[data-demo-prompt]");
      if (demoBtn) {
        const kind = demoBtn.dataset.demoPrompt;
        if (kind === "mustard") {
          if (!this.profile.customNeeds.includes("Mustard")) {
            this.profile.customNeeds.push("Mustard");
            this.version += 1;
            this.persistProfile();
            this.renderAll();
          }
          this.sendPromptToAssistant(
            "Check my local profile (including my custom Mustard allergy) and ask Linden St. Diner if any dish is certified Mustard-free."
          );
        } else if (kind === "saturday") {
          this.sendPromptToAssistant(
            "Plan my Saturday afternoon outing (1:00–6:30 PM) across Mercer Modern Museum, Mercer Metro Access, and Linden St. Diner using my local profile."
          );
        } else if (kind === "elevator") {
          this.sendPromptToAssistant(
            "Check my local profile and ask Mercer Modern Museum if Saturday at 16:30 works for a power wheelchair, plus ask Mercer Metro Access about transit."
          );
        }
      }
    });

    const otherForm = document.querySelector("#other-form");
    const otherInput = document.querySelector("#other-input");
    if (otherForm && otherInput) {
      otherForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = otherInput.value.trim();
        if (val && !this.profile.customNeeds.includes(val)) {
          this.profile.customNeeds.push(val);
          this.version += 1;
          this.persistProfile();
          this.renderAll();
        }
        otherInput.value = "";
      });
    }

    const rollSlider = document.querySelector("#roll-slider");
    if (rollSlider) {
      rollSlider.addEventListener("input", () => {
        this.profile.maxRollMeters = Number(rollSlider.value);
        this.version += 1;
        this.persistProfile();
        this.renderAll();
      });
    }

    const budgetSlider = document.querySelector("#budget-slider");
    if (budgetSlider) {
      budgetSlider.addEventListener("input", () => {
        this.profile.budgetUsd = Number(budgetSlider.value);
        this.version += 1;
        this.persistProfile();
        this.renderAll();
      });
    }

    const strictBtn = document.querySelector("#toggle-strict-fryer");
    if (strictBtn) {
      strictBtn.addEventListener("click", () => {
        this.profile.strictCrossContam = !this.profile.strictCrossContam;
        this.version += 1;
        this.persistProfile();
        this.renderAll();
      });
    }

    const compBtn = document.querySelector("#toggle-companion");
    if (compBtn) {
      compBtn.addEventListener("click", () => {
        this.profile.companionPass = !this.profile.companionPass;
        this.version += 1;
        this.persistProfile();
        this.renderAll();
      });
    }

    const quickSave = document.querySelector("#quick-save-plan");
    if (quickSave) {
      quickSave.addEventListener("click", () => {
        const evalRes = this.evaluateCurrentPlan();
        this.saveItineraryPlan({
          title: "Saturday Mercer Heights Outing",
          summary: `${evalRes.schedule_summary.stop_1} → ${evalRes.schedule_summary.stop_2} → ${evalRes.schedule_summary.stop_3} · Total $${evalRes.budget.totalUsd}/$${evalRes.budget.limitUsd}`,
          citedRecords: evalRes.receipt.records.map((r) => r.record_id),
          expectedVersion: this.version,
        });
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
