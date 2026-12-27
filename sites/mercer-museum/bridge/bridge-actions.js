// Shared read action exposed to calling partner websites (such as ClearRoute Hub)
// through Mercer Modern Museum's action bridge iframe.
import { App } from "../script.js";

class BridgeActions {
  // Strictly public venue accessibility facts — safe for any Open Agentic Web caller.
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "check_museum_access",
      description: "Read Mercer Modern Museum's verified public accessibility records (MUS-ENT-01, MUS-ELV-02, MUS-PASS-03, MUS-SEN-04), admission prices, time slots, and deterministic verdicts for requested times or custom needs. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          requestedTime: {
            type: "string",
            maxLength: 10,
            description: "Optional planned visit start time in 24-hour HH:MM format, such as 13:30 or 16:30.",
          },
          customNeeds: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 60 },
            description: "Optional custom accessibility or sensory needs to check against certified records.",
          },
        },
      },
      execute: (args) => App.checkAccessRecords(args),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
