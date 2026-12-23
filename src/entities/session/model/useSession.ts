import { queryOptions, useQuery } from "@tanstack/react-query";
import { defaultLocale } from "@/shared/config/locale";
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
  const { country } = useSiteLocale();
  // Identity and permissions belong to the market. Language only changes legacy destinations.
  // Share one cache entry across translations, even while the first request is pending.
  const query = useQuery({
    ...sessionOptions({ country, lang: defaultLocale.lang }),
    select: mapSession,
  });
  // Production has no authentication server yet. A failed request is never a guest session.
  if (!__DEV_TOOLS__) return { status: "ready", session: guestSession };
  if (query.isError) return { status: "error", retry: () => void query.refetch() };
  if (query.isPending) return { status: "loading" };
  return { status: "ready", session: query.data };
}
