// Shared read-only allergen & physical access check exposed over Linden St. Diner's cross-origin bridge.
import { App } from "../script.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "check_allergen_matrix",
      description: "Read Linden St. Diner's public allergen, shared-fryer/shared-prep protocol matrix (KIT-DISH-02 to KIT-DISH-08), physical accessibility record (KIT-ACC-01), and deterministic verdicts (VERIFIED_SAFE, CAUTION, BLOCKED, UNVERIFIED). Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          allergies: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 40 },
            description: "Allergens to check, e.g. ['peanuts', 'sesame'].",
          },
          strictCrossContam: {
            type: "boolean",
            description: "When true (default), shared fryers and shared prep surfaces return BLOCKED.",
          },
          customNeeds: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 60 },
            description: "Custom 'Other' allergies to verify against certified_free_of records.",
          },
        },
      },
      execute: (args) => App.checkAllergenMatrix(args),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
