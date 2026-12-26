import type { SessionResponse } from "@/services/types";
import type { Session } from "../model/types";

export const guestSession: Session = {
  identity: "guest",
  hasHistory: false,
  displayName: "",
  providerStatus: "absent",
  company: false,
  manager: false,
};

// Only the API adapter knows the wire names. The router owns the destination URLs.
export function mapSession(data: SessionResponse): Session {
  const common = {
    displayName: data.display_name.trim(),
    revision: data.session_revision,
    company: data.company,
    manager: data.admin,
  };
  if (!data.authenticated) {
    return {
      ...common,
      identity: "guest",
      hasHistory: data.has_guest_history ?? false,
      providerStatus: "absent",
    };
  }
  return {
    ...common,
    identity: "account",
    method: data.auth_method ?? null,
    providerStatus: data.provider ? (data.provider_state ?? "incomplete") : "absent",
  };
}
