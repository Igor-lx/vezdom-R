import { canAccess, selectLogoutScope, type Session } from "@/entities/session";
import { selectProviderOffer } from "@/features/session/model";
import type { PageContext } from "@/shared/navigation/types";
import { profileActions } from "@/components/ProfileHelp/model";
import type { PrimaryAction } from "./types";

const guestRequest = {
  kind: "request.submit",
  requiresLogin: true,
} as const satisfies PrimaryAction;
const accountRequest = {
  kind: "request.submit",
  target: "accountRequest",
} as const satisfies PrimaryAction;
const showcaseJoin = {
  kind: "provider.become",
} as const satisfies PrimaryAction;

export function isProviderCabinet(id: PageContext["id"]) {
  return id === "provider" || id === "profile";
}

export function primaryAction(
  id: PageContext["id"],
  session?: Session,
  service?: PageContext["service"],
): PrimaryAction {
  // The page boundary already masks inaccessible cabinets as a missing page.
  if (id === "forCustomers") {
    if (!session) return null;
    if (canAccess(session, "account")) return accountRequest;
    return selectLogoutScope(session) ? null : guestRequest;
  }
  if (id === "forProviders")
    return session && selectProviderOffer(session) === "join" ? showcaseJoin : null;
  if (id === "account") return accountRequest;
  if (isProviderCabinet(id))
    return session && canAccess(session, id) ? profileActions[session.providerStatus] : null;
  if (id === "service" && service) return { kind: "request.submit", category: service.category };
  return null;
}
