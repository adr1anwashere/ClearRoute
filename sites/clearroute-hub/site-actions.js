// Registers ClearRoute Hub's browser-local actions with the agent runtime.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getLocalProfileAction());
    actions.register(SiteActions.saveItineraryPlanAction());
  }

  static getLocalProfileAction() {
    return {
      name: "get_local_profile",
      description: "Read the visitor's browser-local Accessibility & Allergy Profile (mobility needs, max rolling distance, severe allergies, strict cross-contamination flag, custom 'Other' needs, budget, companion pass), current stateVersion, and linked Mercer Heights partner URLs. Call this first before planning any outing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getLocalProfile(),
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
            description: "Concise summary of verified times, entrances, safety caveats, and cost.",
          },
          citedRecords: {
            type: "array",
            maxItems: 20,
            items: { type: "string", maxLength: 40 },
            description: "List of cited peer record IDs such as MUS-ENT-01, MUS-ELV-02.",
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
