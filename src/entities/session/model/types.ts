// "incomplete" means the role exists, but no profile has been submitted.
export type ProviderStatus = "absent" | "incomplete" | "pending" | "approved" | "suspended";

export type Session = {
  /** Monotonic session version for conditional operations. Not a credential. */
  revision?: number;
  displayName: string;
  company: boolean;
  manager: boolean;
} & (
  | { identity: "guest"; hasHistory: boolean; providerStatus: "absent" }
  | { identity: "account"; method: "telegram" | "email" | null; providerStatus: ProviderStatus }
);

export type Cabinet = "customer" | "provider" | "company" | "office";
export type LogoutScope = "personal" | "company" | "manager";

export type ActiveLogoutScope = LogoutScope | null;

export type SessionSelector<T> = (session: Session) => T;
type UnresolvedSession = { status: "loading" } | { status: "error"; retry: () => void };
export type SessionSelection<T> = UnresolvedSession | { status: "ready"; value: T };
export type SessionState = UnresolvedSession | { status: "ready"; session: Session };
