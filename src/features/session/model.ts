import { loadingControls } from "./actions";
import {
  canAccess,
  providerDestination,
  selectLogoutScope,
  type Session,
} from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type {
  ActiveSession,
  GuestControls,
  LogoutAction,
  RequestFocus,
  SelectedSession,
  SessionControls,
} from "./types";

// The menu and the open account page share the same localized destinations.
const customerOnly = { customer: "account", provider: null } as const;
const dualRole = {
  customer: "account.customer",
  provider: { label: "account.provider", page: "provider" },
} as const;
const onboarding = {
  ...dualRole,
  provider: { ...dualRole.provider, page: "profile" },
} as const;

export function selectPersonalCabinets(session: Session) {
  if (!canAccess(session, "account")) return null;
  const destination = providerDestination(session);
  if (!destination) return customerOnly;
  return destination === "profile" ? onboarding : dualRole;
}

// Keep the current URL unless this verified account needs provider onboarding.
export function accessDestination(intent: RegistrationIntent, session: Session) {
  return intent === "provider" && providerDestination(session) === "profile" ? "profile" : null;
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
