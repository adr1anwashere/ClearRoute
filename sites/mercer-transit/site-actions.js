// Registers Mercer Metro Access transit & elevator status actions.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.checkStepFreeHopAction());
    actions.register(SiteActions.requestRampAssistanceAction());
  }

  static checkStepFreeHopAction() {
    return {
      name: "check_step_free_hop",
      description: "Read live Mercer Metro Access step-free route options between Mercer Modern Museum and Linden St. Diner, including Subway Exit A elevator outage EL-409 (TRN-ELV-409), direct 680m curb-cut roll (TRN-WALK-01), M14-A Low-Floor Ramp Shuttle at Exit B (TRN-M14-A, 110m roll, 15:45, $3/rider), fares, and stateVersion.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          maxRollMeters: {
            type: "integer",
            minimum: 50,
            maximum: 2000,
            description: "Visitor's maximum comfortable rolling/walking distance in meters (default 400).",
          },
          partySize: {
            type: "integer",
            minimum: 1,
            maximum: 6,
            description: "Number of riders (default 2).",
          },
          stepFreeRequired: {
            type: "boolean",
            description: "Whether step-free boarding and working elevators are required (default true).",
          },
          customNeeds: {
            type: "array",
            maxItems: 10,
            items: { type: "string", maxLength: 60 },
            description: "Optional custom transit needs to check against certified records.",
          },
        },
      },
      execute: (args) => App.page.getState(args),
    };
  }

  static requestRampAssistanceAction() {
    return {
      name: "request_ramp_assistance",
      description: "Log a simulated demo wheelchair ramp boarding notice for the M14-A Low-Floor Shuttle at Exit B · Mercer Plaza. Always call website_check_step_free_hop first in the same turn to read stateVersion. The browser asks the visitor to confirm first. No payment is taken.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["riderName", "departureTime", "expectedVersion"],
        properties: {
          riderName: {
            type: "string",
            maxLength: 80,
            description: "Rider name for the demo boarding notice.",
          },
          departureTime: {
            type: "string",
            enum: App.HUB.shuttleDepartures,
            description: "M14-A departure time (HH:MM).",
          },
          mobilityDevice: {
            type: "string",
            enum: ["power_wheelchair", "manual_wheelchair", "crutches_or_walker"],
            description: "Mobility aid needing low-floor ramp deployment.",
          },
          partySize: {
            type: "integer",
            minimum: 1,
            maximum: 6,
            description: "Total riders (default 2).",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest stateVersion returned by website_check_step_free_hop.",
          },
        },
      },
      execute: (args) => App.page.requestRampAssistance(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
