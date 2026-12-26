import { loadingControls } from "./actions";
import { selectLogoutScope, type Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type {
  ActiveSession,
  GuestControls,
  LogoutAction,
  RequestFocus,
  SelectedSession,
  SessionControls,
} from "./types";

// Keep the current URL unless this verified account needs provider onboarding.
export function accessDestination(intent: RegistrationIntent, session: Session) {
  return intent === "provider" && session.providerStatus === "incomplete" ? "profile" : null;
}

// The header does not depend on profile status, the existence of guest requests or the login method.
export function selectActiveSession(session: Session): ActiveSession {
  const scope = selectLogoutScope(session);
  return scope ? { scope, name: session.displayName, revision: session.revision } : null;
}

// Actions are passed as individual props. Only the guest controls outlive a dialog transition.
export function sessionControls(
  state: SelectedSession,
  guest: GuestControls,
  logout: LogoutAction,
  requestFocus: RequestFocus,
  fallbackName: string,
): SessionControls {
  if (state.status === "loading") return loadingControls;
  if (state.status === "error") {
    const onRetry = () => {
      requestFocus();
      state.retry();
    };
    return { kind: "error", onRetry };
  }
  const user = state.value;
  if (!user) return guest;
  const onSignOut = () => {
    requestFocus();
    logout.mutate(user);
  };
  return {
    kind: "signedIn",
    name: user.name || fallbackName,
    pending: logout.isPending,
    failed: logout.isError,
    onSignOut,
  };
}
