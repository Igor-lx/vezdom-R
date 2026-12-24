import { selectLogoutScope, type Session } from "@/entities/session";
import type { ActiveSession, SessionAction, SessionControls } from "./types";

// The header does not depend on profile status, the existence of guest requests or the login method.
export function selectActiveSession(session: Session): ActiveSession {
  const scope = selectLogoutScope(session);
  return scope ? { scope, name: session.displayName } : null;
}

export function sessionAction(props: SessionControls): SessionAction {
  switch (props.kind) {
    case "loading":
      return { label: "loading", loading: true };
    case "error":
      return { label: "retry", onClick: props.onRetry, retry: true };
    case "guest":
      return { label: "signin", onClick: props.onSignIn, opensDialog: true };
    case "signedIn":
      return {
        label: props.failed ? "retryLogout" : "logout",
        onClick: props.onSignOut,
        loading: props.pending,
        retry: props.failed,
      };
  }
}
