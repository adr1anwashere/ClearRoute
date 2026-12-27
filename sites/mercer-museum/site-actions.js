// Registers Mercer Modern Museum's page actions with the browser runtime.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.checkMuseumAccessAction());
    actions.register(SiteActions.holdTimedEntryAction());
  }

  static checkMuseumAccessAction() {
    return {
      name: "check_museum_access",
      description: "Read Mercer Modern Museum's verified accessibility records (MUS-ENT-01 step-free entrance, MUS-ELV-02 Saturday 16:00 elevator maintenance, MUS-PASS-03 free companion pass & restrooms, MUS-SEN-04 quiet room), available time slots, current stateVersion, and deterministic safety verdicts. Pass requestedTime (HH:MM) or customNeeds if the visitor mentions them.",
      effect: "read",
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
      execute: (args) => App.page.getState(args),
    };
  }

  static holdTimedEntryAction() {
    return {
      name: "hold_timed_entry",
      description: "Create a simulated demo timed-entry hold at Mercer Modern Museum. Always call website_check_museum_access first in the same turn to read stateVersion and confirm elevator hours. The browser opens a confirmation dialog before anything is saved. No payment is taken.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["guestName", "timeSlot", "expectedVersion"],
        properties: {
          guestName: {
            type: "string",
            maxLength: 80,
            description: "Visitor name for the demo timed-entry hold.",
          },
          timeSlot: {
            type: "string",
            enum: App.VENUE.timeSlots,
            description: "Timed-entry slot (HH:MM).",
          },
          companionPass: {
            type: "boolean",
            description: "Set true to apply the free companion pass (2 guests for $18).",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest stateVersion returned by website_check_museum_access.",
          },
        },
      },
      execute: (args) => App.page.holdTimedEntry(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
