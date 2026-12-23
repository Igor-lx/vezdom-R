import { queryOptions, useQuery } from "@tanstack/react-query";
import type { SiteLocale } from "@/shared/config/types";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { guestSession, mapSession } from "../api/mapSession";
import type { SessionState } from "./types";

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

export function useSession(): SessionState {
  const locale = useSiteLocale();
  const query = useQuery({
    ...sessionOptions(locale),
    select: mapSession,
    // Preserve mounted forms across translations, never across countries or a session reset.
    placeholderData: (data, previous) =>
      previous?.queryKey[1].country === locale.country &&
      previous.state.status === "success" &&
      !previous.state.isInvalidated
        ? data
        : undefined,
  });
  // Production has no authentication server yet. A failed request is never a guest session.
  if (!__DEV_TOOLS__) return { status: "ready", session: guestSession };
  if (query.isError) return { status: "error", retry: () => void query.refetch() };
  if (query.isPending) return { status: "loading" };
  return { status: "ready", session: query.data };
}
