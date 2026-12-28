import { hasProviderRole, type Session } from "@/entities/session";
import { requestAnchor } from "@/shared/navigation/anchors";
import type { PageContext } from "@/shared/navigation/types";
import type { PrimaryAction, ProfileActions } from "./types";

const showcaseRequest = {
  kind: "request.submit",
  target: requestAnchor,
} as const satisfies PrimaryAction;
const accountRequest = {
  kind: "request.submit",
  target: "accountRequest",
} as const satisfies PrimaryAction;
const editProfile = { kind: "provider.profile.edit", target: "profile" } as const;
const profileActions = {
  absent: null,
  incomplete: null,
  approved: { ...editProfile, label: "profile.approved", tone: "success" },
  pending: { ...editProfile, label: "profile.pending", tone: "warning" },
  suspended: { kind: "support.contact", label: "profile.suspended", tone: "error" },
} as const satisfies ProfileActions;
export const profileStatuses = [
  profileActions.approved,
  profileActions.pending,
  profileActions.suspended,
] as const;
const providerSignIn = {
  kind: "provider.become",
  target: "signin",
} as const satisfies PrimaryAction;
const providerProfile = {
  kind: "provider.become",
  target: "profile",
} as const satisfies PrimaryAction;

export function primaryAction(
  id: PageContext["id"],
  session?: Session,
  service?: PageContext["service"],
): PrimaryAction {
  // The page boundary already masks inaccessible cabinets as a missing page.
  if (id === "forCustomers") return showcaseRequest;
  if (id === "account") return accountRequest;
  if (id === "provider") return session ? profileActions[session.providerStatus] : null;
  if (id === "service" && service) return { kind: "request.submit", category: service.category };
  if (id !== "forProviders" || !session || hasProviderRole(session)) return null;
  return session.identity === "account" ? providerProfile : providerSignIn;
}
