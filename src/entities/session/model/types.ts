export type ProviderStatus = "absent" | "pending" | "approved" | "suspended";

export type Session = {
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

export type SessionState =
  | { status: "loading" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; session: Session };
