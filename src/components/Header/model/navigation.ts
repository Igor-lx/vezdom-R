import { hasProviderRole, type Session } from "@/entities/session";
import { showcaseSections } from "@/shared/config/routes";
import type { PageContext } from "@/shared/navigation/types";
import type { AnchorsByPage, PrimaryAction, ProfileActions } from "./types";

// Remove disabled on each page once the section with the matching id exists.
const howItWorks = { to: `#${showcaseSections.how}`, label: "how" } as const;
const services = { to: `#${showcaseSections.services}`, label: "services" } as const;
const about = { to: `#${showcaseSections.about}`, label: "about" } as const;
const questions = { to: "#questions", label: "questions", disabled: true } as const;
const noAnchors = [] as const;
const anchorsByPage: AnchorsByPage = {
  forCustomers: [howItWorks, services, about, questions],
  forProviders: [{ ...howItWorks, disabled: true }],
};

export function pageAnchors(id: PageContext["id"]) {
  return (id && anchorsByPage[id]) ?? noAnchors;
}

const submitRequest = { kind: "request.submit" } as const satisfies PrimaryAction;
const editProfile = { kind: "provider.profile.edit", target: "profile" } as const;
const profileActions = {
  absent: null,
  incomplete: null,
  approved: { ...editProfile, label: "profile.approved", tone: "success" },
  pending: { ...editProfile, label: "profile.pending", tone: "warning" },
  suspended: { kind: "manager.contact", label: "profile.suspended", tone: "error" },
} as const satisfies ProfileActions;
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
  if (id === "forCustomers" || id === "account") return submitRequest;
  if (id === "provider") return session ? profileActions[session.providerStatus] : null;
  if (id === "service" && service) return { ...submitRequest, category: service.category };
  if (id !== "forProviders" || !session || hasProviderRole(session)) return null;
  return session.identity === "account" ? providerProfile : providerSignIn;
}
