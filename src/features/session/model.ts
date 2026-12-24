import { selectLogoutScope, type Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type { ActiveSession, SessionAction, SessionControls } from "./types";

// Keep the current URL unless this verified account needs provider onboarding.
export function accessDestination(intent: RegistrationIntent, session: Session) {
  return intent === "provider" && session.providerStatus === "incomplete" ? "profile" : null;
}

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
