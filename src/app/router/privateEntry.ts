import type { QueryClient } from "@tanstack/react-query";
import type { RouterState } from "react-router-dom";
import { canAccess, mapSession, sessionOptions } from "@/entities/session";
import { parseLocale } from "@/shared/config/locale";
import { isPageId, pageRules } from "@/shared/navigation/pageContext";

// The router has committed the URL but React may not have mounted the page yet.
// Only mark internal navigation with confirmed access. A direct load is always POP.
export function rememberPrivateNavigation(client: QueryClient, state: RouterState) {
  if (state.historyAction === "POP" || state.navigation.state !== "idle") return;
  const match = state.matches.at(-1);
  if (!match || !isPageId(match.route.id)) return;
  const { access } = pageRules[match.route.id];
  if (access === "public") return;
  const locale = parseLocale(match.params.country, match.params.lang);
  if (!locale) return;
  const { queryKey } = sessionOptions();
  const session = client.getQueryState(queryKey);
  if (session?.status === "success" && session.data && canAccess(mapSession(session.data), access))
    rememberOpened(state.location.key);
}

// This marker belongs to one browser history entry. It can only select a
// fallback after access has been denied, never grant access or supply a URL.
export function wasOpened(key: string) {
  return typeof window !== "undefined" && window.history.state?.vezdomOpened === key;
}

export function rememberOpened(key: string) {
  if (wasOpened(key)) return;
  const { history } = window;
  // Preserve the router's own state. Do not tag an entry if navigation raced
  // the previous screen's render.
  const state = history.state;
  if ((state?.key ?? "default") !== key) return;
  history.replaceState({ ...state, vezdomOpened: key }, "");
}
