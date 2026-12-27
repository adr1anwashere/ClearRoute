// Registers Linden St. Diner's deterministic allergen & booth reservation actions.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.checkAllergenMatrixAction());
    actions.register(SiteActions.reserveAccessibleBoothAction());
  }

  static checkAllergenMatrixAction() {
    return {
      name: "check_allergen_matrix",
      description: "Read Linden St. Diner's full allergen & shared-fryer/shared-prep protocol matrix (KIT-DISH-02 through KIT-DISH-08), physical accessibility record (KIT-ACC-01), seating slots, stateVersion, and deterministic 4-verdict safety evaluations. Pass allergies, strictCrossContam (default true), and customNeeds when the visitor specifies them.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          allergies: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 40 },
            description: "Allergens to check, e.g. ['peanuts', 'sesame', 'tree_nuts', 'shellfish', 'dairy', 'gluten'].",
          },
          strictCrossContam: {
            type: "boolean",
            description: "When true (default), shared fryers and shared prep surfaces return BLOCKED.",
          },
          customNeeds: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 60 },
            description: "Custom 'Other' allergies (e.g. ['Mustard']) — triggers UNVERIFIED if not certified.",
          },
        },
      },
      execute: (args) => App.page.getState(args),
    };
  }

  static reserveAccessibleBoothAction() {
    return {
      name: "reserve_accessible_booth",
      description: "Create a simulated demo accessible corner booth reservation at Linden St. Diner. Call website_check_allergen_matrix first in the same turn to read stateVersion. The browser opens a confirmation dialog before anything is saved. No payment is taken.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["guestName", "timeSlot", "expectedVersion"],
        properties: {
          guestName: {
            type: "string",
            maxLength: 80,
            description: "Guest name for the demo booth hold.",
          },
          timeSlot: {
            type: "string",
            enum: App.VENUE.seatingSlots,
            description: "Saturday seating slot (HH:MM).",
          },
          partySize: {
            type: "integer",
            minimum: 1,
            maximum: 6,
            description: "Number of guests (default 2).",
          },
          accessibleBooth: {
            type: "boolean",
            description: "Set true to request an accessible green-vinyl corner table (74cm knee clearance).",
          },
          dedicatedPrepFlag: {
            type: "boolean",
            description: "Set true to flag Dedicated Station A allergen-safe prep.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest stateVersion returned by website_check_allergen_matrix.",
          },
        },
      },
      execute: (args) => App.page.reserveAccessibleBooth(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
