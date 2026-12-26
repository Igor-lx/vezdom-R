import { hasProviderRole, type Session } from "@/entities/session";
import { sectionHomes } from "@/shared/navigation/sections";
import type { PageContext } from "@/shared/navigation/types";
import type { AnchorsByPage, PrimaryAction } from "./types";

export function audienceTarget(home: PageContext["home"]) {
  return home === sectionHomes.providers ? sectionHomes.customers : sectionHomes.providers;
}

// Remove disabled on each page once the section with the matching id exists.
const howItWorks = { to: "#how", label: "how", disabled: true } as const;
const services = { to: "#services", label: "services", disabled: true } as const;
const noAnchors = [] as const;
const anchorsByPage: AnchorsByPage = {
  forCustomers: [howItWorks, services],
  forProviders: [howItWorks],
};

export function pageAnchors(id: PageContext["id"]) {
  return (id && anchorsByPage[id]) ?? noAnchors;
}

const submitRequest = { kind: "request.submit" } as const satisfies PrimaryAction;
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
  if (id === "forCustomers") return submitRequest;
  if (id === "service" && service) return { ...submitRequest, category: service.category };
  if (id !== "forProviders" || !session || hasProviderRole(session)) return null;
  return session.identity === "account" ? providerProfile : providerSignIn;
}
