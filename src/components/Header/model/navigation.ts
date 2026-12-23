import { hasProviderProfile, type Session } from "@/entities/session";
import type { PageContext } from "@/shared/navigation/types";
import type { PrimaryAction } from "./types";

export function audienceTarget(id: PageContext["id"]) {
  if (id === "forCustomers") return "forProviders";
  if (id === "forProviders") return "forCustomers";
  return null;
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
