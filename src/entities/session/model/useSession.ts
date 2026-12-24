import { queryOptions, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import type { SessionResponse } from "@/services/types";
import type { PageAccess } from "@/shared/navigation/types";
import { defaultLocale } from "@/shared/config/locale";
import type { SiteLocale } from "@/shared/config/types";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { guestSession, mapSession } from "../api/mapSession";
import { canAccess } from "./selectors";
import type { Session, SessionSelection, SessionSelector, SessionState } from "./types";

export const sessionKey = ["session"] as const;

// The v2 response still contains localized URLs. Only the developer preview displays them.
export function sessionOptions(locale: SiteLocale) {
  return queryOptions({
    queryKey: [...sessionKey, locale] as const,
    queryFn: async ({ signal }) => {
      const { api } = await import("@/services/api");
      return api.session(locale, signal);
    },
    enabled: __DEV_TOOLS__,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useSessionSelection<T>(select: SessionSelector<T>): SessionSelection<T> {
  const { country } = useSiteLocale();
  const project = useCallback((data: SessionResponse) => select(mapSession(data)), [select]);
  // Identity and permissions belong to the market. Language only changes legacy destinations.
  // Share one cache entry across translations, even while the first request is pending.
  const query = useQuery({
    ...sessionOptions({ country, lang: defaultLocale.lang }),
    select: project,
  });
  // Production has no authentication server yet. A failed request is never a guest session.
  if (!__DEV_TOOLS__) return { status: "ready", value: select(guestSession) };
  if (query.isError) return { status: "error", retry: () => void query.refetch() };
  if (query.isPending) return { status: "loading" };
  return { status: "ready", value: query.data };
}

const wholeSession = (session: Session) => session;

export function useSession(): SessionState {
  const state = useSessionSelection(wholeSession);
  return state.status === "ready" ? { status: "ready", session: state.value } : state;
}

export function usePageAccess(access: PageAccess) {
  const select = useCallback((session: Session) => canAccess(session, access), [access]);
  return useSessionSelection(select);
}
