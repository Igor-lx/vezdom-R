import { loadingControls } from "./actions";
import {
  canAccess,
  hasProviderRole,
  providerDestination,
  selectLogoutScope,
  type Session,
} from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type {
  AccessSource,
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

// An explicit showcase action also opens an existing profile without resetting it.
export function accessDestination(
  intent: RegistrationIntent,
  session: Session,
  source: AccessSource = "standard",
) {
  if (source === "switchAccount") return "forCustomers";
  const destination = providerDestination(session);
  if (intent !== "provider" || !destination) return null;
  return source === "join" || destination === "profile" ? "profile" : null;
}

export function selectProviderOffer(session: Session) {
  if (hasProviderRole(session)) return "profile";
  if (session.identity === "guest" && (session.manager || session.company)) return null;
  return "join";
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
