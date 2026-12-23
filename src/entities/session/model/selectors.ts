import type { Session, Cabinet, ActiveLogoutScope } from "./types";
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

export function selectCabinets(session: Session) {
  const cabinets: Cabinet[] = [];
  if (session.identity === "account") cabinets.push("customer");
  if (hasProviderProfile(session)) cabinets.push("provider");
  if (session.company) cabinets.push("company");
  if (session.manager) cabinets.push("office");
  return cabinets;
}

export function selectLogoutScope(session: Session): ActiveLogoutScope {
  if (session.identity === "account") return "personal";
  if (session.manager) return "manager";
  if (session.company) return "company";
  return null;
}
