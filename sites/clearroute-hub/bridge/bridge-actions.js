// Public read-only capability summary shared with other Open Agentic Web callers.
// Never exposes the visitor's private browser-local profile.
import { App } from "../script.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_local_profile",
      description: "Returns ClearRoute Hub's public coordinator capabilities and Mercer Heights partner list (never returns a visitor's private profile over the cross-origin bridge).",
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
        service: "ClearRoute Mercer Heights Coordinator",
        privacy_boundary: "Private profiles stay strictly in the visitor's own browser; bridge callers see public partner metadata only.",
        partners: App.PARTNERS,
      }),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
