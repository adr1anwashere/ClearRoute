// Public read-only transit & elevator alert check exposed over Mercer Metro Access's cross-origin bridge.
import { App } from "../script.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "check_step_free_hop",
      description: "Read live Mercer Metro Access step-free route options, Exit A subway elevator outage EL-409 (TRN-ELV-409), Exit B M14-A Low-Floor Ramp Shuttle (TRN-M14-A, 110m roll, 15:45, $3/rider), and direct 680m curb-cut roll (TRN-WALK-01). Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          maxRollMeters: {
            type: "integer",
            minimum: 50,
            maximum: 2000,
            description: "Visitor's max rolling distance in meters (default 400).",
          },
          partySize: {
            type: "integer",
            minimum: 1,
            maximum: 6,
            description: "Number of riders (default 2).",
          },
          stepFreeRequired: {
            type: "boolean",
            description: "Whether step-free access is required (default true).",
          },
          customNeeds: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 60 },
            description: "Optional custom transit needs.",
          },
        },
      },
      execute: (args) => App.checkStepFreeHop(args),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
