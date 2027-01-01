import type { Session, Cabinet, ActiveLogoutScope } from "./types";
import { pageRules } from "@/shared/navigation/pageContext";
import type { PageAccess } from "@/shared/navigation/types";

export function hasProviderRole(session: Session) {
  return session.providerStatus !== "absent";
}

export function providerDestination(session: Session) {
  if (!hasProviderRole(session)) return null;
  return session.providerStatus === "incomplete" ? "profile" : "provider";
}

export function canAccess(session: Session, access: PageAccess) {
  switch (access) {
    case "public":
      return true;
    case "account":
      return session.identity === "account";
    case "profile":
      return (
        session.identity === "account" &&
        hasProviderRole(session) &&
        session.providerStatus !== "suspended"
      );
    case "provider":
      return providerDestination(session) === "provider";
    case "company":
      return session.company;
    case "manager":
      return session.manager;
  }
}

const cabinets: readonly Cabinet[] = ["customer", "provider", "company", "office"];

export function selectCabinets(session: Session) {
  return cabinets.filter((id) =>
    canAccess(session, pageRules[id === "customer" ? "account" : id].access),
  );
}

export function selectLogoutScope(session: Session): ActiveLogoutScope {
  if (session.identity === "account") return "personal";
  if (session.manager) return "manager";
  if (session.company) return "company";
  return null;
}
