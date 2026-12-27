// Registers ClearRoute Hub's browser-local profile, deterministic tradeoff auditor, and save actions.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getLocalProfileAction());
    actions.register(SiteActions.evaluateSaturdayPlanAction());
    actions.register(SiteActions.saveItineraryPlanAction());
  }

  static getLocalProfileAction() {
    return {
      name: "get_local_profile",
      description: "Read the visitor's browser-local Accessibility & Allergy Profile (mobility needs, max rolling distance, severe allergies, strict cross-contamination rule, custom 'Other' needs, budget, companion pass), current stateVersion, and all 3 linked Mercer Heights peer URLs. Call this first before planning.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getLocalProfile(),
    };
  }

  static evaluateSaturdayPlanAction() {
    return {
      name: "evaluate_saturday_plan",
      description: "Run ClearRoute's deterministic multi-constraint safety, schedule, rolling-distance, and budget tradeoff auditor against the visitor's browser-local profile. Returns exact caught traps, budget math, recommended stop sequence, and cited <safety-receipt> records.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.evaluateCurrentPlan(),
    };
  }

  static saveItineraryPlanAction() {
    return {
      name: "save_itinerary_plan",
      description: "Save a verified outing itinerary plan into the visitor's local browser tab. Call website_get_local_profile first in the same turn to obtain the current stateVersion. Always include cited record_ids from peer sites. The browser asks the visitor to confirm before saving.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "summary", "citedRecords", "expectedVersion"],
        properties: {
          title: {
            type: "string",
            maxLength: 100,
            description: "Short itinerary title (e.g., Saturday Mercer Heights Outing).",
          },
          summary: {
            type: "string",
            maxLength: 500,
            description: "Concise summary of verified times, entrances, safety caveats, and total cost.",
          },
          citedRecords: {
            type: "array",
            maxItems: 20,
            items: { type: "string", maxLength: 40 },
            description: "List of cited peer record IDs such as MUS-ENT-01, MUS-ELV-02, KIT-DISH-04, TRN-M14-A.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest stateVersion from website_get_local_profile.",
          },
        },
      },
      execute: (args) => App.page.saveItineraryPlan(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
