import { canAccess, selectCabinets, selectLogoutScope, type Session } from "@/entities/session";
import { pageRules } from "@/shared/navigation/pageContext";
import type { AccountControl } from "./types";

export function selectAccountControl(session: Session): AccountControl {
  const scope = selectLogoutScope(session);
  if (!scope) return { kind: "guest", showHistory: canAccess(session, pageRules.customer.access) };
  const targets = selectCabinets(session);
  const [target] = targets;
  if (target && targets.length === 1) return { kind: "direct", target, scope };
  return { kind: "menu", targets, scope };
}
