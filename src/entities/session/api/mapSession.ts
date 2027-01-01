import type { SessionResponse } from "@/services/types";
import type { Session } from "../model/types";

export const guestSession: Session = {
  revision: 0,
  dataScope: "anonymous",
  identity: "guest",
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
    dataScope: data.data_scope,
    company: data.company,
    manager: data.admin,
  };
  if (!data.authenticated) {
    return {
      ...common,
      identity: "guest",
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
