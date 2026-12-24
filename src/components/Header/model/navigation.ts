import { hasProviderProfile, type Session } from "@/entities/session";
import { sectionHomes } from "@/shared/navigation/sections";
import type { PageContext } from "@/shared/navigation/types";
import type { AnchorsByPage, PrimaryAction } from "./types";

export function audienceTarget(home: PageContext["home"]) {
  return home === sectionHomes.providers ? sectionHomes.customers : sectionHomes.providers;
}

// Remove disabled on each page once the section with the matching id exists.
const anchorsByPage: AnchorsByPage = {
  forCustomers: [
    { to: "#how", label: "how", disabled: true },
    { to: "#services", label: "services", disabled: true },
  ],
  forProviders: [{ to: "#how", label: "how", disabled: true }],
};

export function pageAnchors(id: PageContext["id"]) {
  return (id && anchorsByPage[id]) ?? [];
}

export function primaryAction(
  id: PageContext["id"],
  session?: Session,
  service?: PageContext["service"],
): PrimaryAction {
  if (id === "forCustomers") return { kind: "request.submit" };
  if (id === "service" && service) return { kind: "request.submit", category: service.category };
  if (id !== "forProviders" || !session || hasProviderProfile(session)) return null;
  return { kind: "provider.become", target: session.identity === "account" ? "profile" : "signin" };
}
