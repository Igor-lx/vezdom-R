import { queryOptions, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import type { SessionResponse } from "@/services/types";
import type { PageAccess } from "@/shared/navigation/types";
import { identityLocale, sessionQueryKey } from "@/services/sessionCache";
import type { SiteLocale } from "@/shared/config/types";
import { sessionQueryPolicy } from "@/shared/config/runtime/queries";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { guestSession, mapSession } from "../api/mapSession";
import { canAccess } from "./selectors";
import type { Session, SessionSelection, SessionSelector, SessionState } from "./types";

export { sessionKey } from "@/services/sessionCache";

// The v2 response still contains localized URLs. Only the developer preview displays them.
export function sessionOptions(locale: SiteLocale) {
  return queryOptions({
    queryKey: sessionQueryKey(locale),
    queryFn: async ({ signal }) => {
      const { api } = await import("@/services/api");
      return api.session(locale, signal);
    },
    enabled: __DEV_TOOLS__,
    ...sessionQueryPolicy,
  });
}

export function useSessionSelection<T>(
  select: SessionSelector<T>,
  subscribe = true,
): SessionSelection<T> {
  const locale = useSiteLocale();
  const project = useCallback((data: SessionResponse) => select(mapSession(data)), [select]);
  // Identity and permissions belong to the market. Language only changes legacy destinations.
  // Share one cache entry across translations, even while the first request is pending.
  const enabled = __DEV_TOOLS__ && subscribe;
  const { status, data, refetch } = useQuery({
    ...sessionOptions(identityLocale(locale)),
    enabled,
    subscribed: subscribe,
    select: project,
  });
  // Preserve the selected value's identity across unrelated renders of its owner.
  return useMemo<SessionSelection<T>>(() => {
    // Production has no authentication server yet. A failed request is never a guest session.
    if (!enabled) return { status: "ready", value: select(guestSession) };
    if (status === "error") return { status: "error", retry: () => void refetch() };
    if (status === "pending") return { status: "loading" };
    return { status: "ready", value: data };
  }, [enabled, select, status, data, refetch]);
}

const wholeSession = (session: Session) => session;

export function useSession(): SessionState {
  const state = useSessionSelection(wholeSession);
  return state.status === "ready" ? { status: "ready", session: state.value } : state;
}

export function usePageAccess(access: PageAccess) {
  const select = useCallback((session: Session) => canAccess(session, access), [access]);
  return useSessionSelection(select, access !== "public");
}
