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

// A role or a display name cannot establish how the user signed in.
export function selectActiveSession(session: Session): ActiveSession {
  const scope = selectLogoutScope(session);
  if (!scope) return null;
  const canSwitchTelegram = session.identity === "account" && session.method === "telegram";
  return { scope, name: session.displayName, revision: session.revision, canSwitchTelegram };
}

// Pass handlers separately so opening a dialog keeps the controls stable.
export function sessionControls(
  state: SelectedSession,
  guest: GuestControls,
  logout: LogoutAction,
  onSignOut: VoidFunction,
  requestFocus: RequestFocus,
  fallbackName: string,
  onSwitchAccount?: VoidFunction,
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
  return {
    kind: "signedIn",
    name: user.name || fallbackName,
    pending: logout.isPending,
    failed: logout.isError,
    onSignOut,
    onSwitchAccount: user.canSwitchTelegram ? onSwitchAccount : undefined,
  };
}
