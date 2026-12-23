import type { Session, Cabinet, ActiveLogoutScope } from "./types";
import { pageRules } from "@/shared/navigation/pageContext";
import type { PageAccess } from "@/shared/navigation/types";

export function hasProviderProfile(session: Session) {
  return session.providerStatus !== "absent";
}

export function canAccess(session: Session, access: PageAccess) {
  switch (access) {
    case "public":
      return true;
    case "customer":
      return session.identity === "account" || session.hasHistory;
    case "account":
      return session.identity === "account";
    case "provider":
      return hasProviderProfile(session);
    case "company":
      return session.company;
    case "manager":
      return session.manager;
  }
}

const cabinets: readonly Cabinet[] = ["customer", "provider", "company", "office"];

export function selectCabinets(session: Session) {
  // Guest history opens the request list without creating a personal account.
  return cabinets.filter(
    (id) =>
      (id !== "customer" || session.identity === "account") &&
      canAccess(session, pageRules[id].access),
  );
}

export function selectLogoutScope(session: Session): ActiveLogoutScope {
  if (session.identity === "account") return "personal";
  if (session.manager) return "manager";
  if (session.company) return "company";
  return null;
}
