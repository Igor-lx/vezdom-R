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
  AccessReturnPages,
  AccessSource,
  ActiveSession,
  GuestControls,
  LogoutAction,
  ActiveProviderScope,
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

// A request or account switch takes precedence over provider onboarding.
const returnPages = {
  standard: null,
  join: null,
  request: "accountRequest",
  switchAccount: "forCustomers",
} as const satisfies AccessReturnPages;

const providerHints = {
  profile: "auth.provider_next",
  accountRequest: "auth.provider_after_request",
  forCustomers: "auth.provider_after_switch",
} as const;

export function providerRegistrationHint(source: AccessSource = "standard") {
  return providerHints[returnPages[source] ?? "profile"];
}

export function selectProviderScope(session: Session): ActiveProviderScope {
  return session.identity === "account"
    ? { revision: session.revision, owner: session.dataScope }
    : null;
}

export function selectProviderCustomer(session: Session): ActiveProviderScope {
  return hasProviderRole(session) ? null : selectProviderScope(session);
}

// A sign-in can continue a join request, but cannot grant a role.
export function accessDestination(
  intent: RegistrationIntent,
  session: Session,
  source: AccessSource = "standard",
) {
  const target = returnPages[source];
  if (target === "forCustomers") return target;
  if (target === "accountRequest") return canAccess(session, "account") ? target : null;
  if (intent !== "provider") return null;
  if (source === "join") {
    const customer = selectProviderCustomer(session);
    if (customer) return { kind: "confirmProvider", customer } as const;
  }
  if (!canAccess(session, "profile")) return null;
  return source === "join" || providerDestination(session) === "profile" ? "profile" : null;
}

export function selectProviderOffer(session: Session) {
  if (hasProviderRole(session)) return canAccess(session, "profile") ? "profile" : "suspended";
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
