// Public read-only coordinator metadata shared with other Open Agentic Web callers.
// Never exposes a visitor's private browser-local profile across origins.
import { App } from "../script.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_local_profile",
      description: "Returns ClearRoute Hub's public coordinator metadata, open safety schema URL, and 3 Mercer Heights peer links (never exposes any visitor's private profile across origins).",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => ({
        ok: true,
        service: "ClearRoute · Mercer Heights Outing Coordinator",
        schema_url: "https://clearroute-hub.pages.dev/schema/access-allergen-v1.schema.json",
        privacy_boundary: "Private profiles stay strictly in the visitor's own browser; bridge callers see public partner metadata only.",
        partners: App.PARTNERS,
      }),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
