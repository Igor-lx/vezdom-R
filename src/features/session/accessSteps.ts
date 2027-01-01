import type { AccessEvent, AccessState } from "./types";

export function accessSteps(state: AccessState, event: AccessEvent): AccessState {
  switch (event.type) {
    case "register":
      return { ...state, mode: "register", pending: null, expired: false };
    case "role":
      return { ...state, intent: event.intent };
    case "missing":
      return {
        ...state,
        pending: event.identity,
        expired: false,
        email: event.identity.method === "email" ? event.identity.label : state.email,
      };
    case "expired":
    case "back":
      return {
        ...state,
        // Keep the choice made before verification, discard one made for a missing identity.
        intent: state.mode === "register" ? state.intent : event.intent,
        pending: null,
        expired: event.type === "expired",
      };
  }
}
