import type { QueryClient } from "@tanstack/react-query";
import { defaultLocale } from "@/shared/config/locale";
import type { SiteLocale } from "@/shared/config/types";
import type { ConfirmedSession, SessionResponse } from "./types";

export const sessionKey = ["session"] as const;
export const sessionQueryKey = (locale: SiteLocale) => [...sessionKey, locale] as const;
export const identityLocale = (locale: SiteLocale): SiteLocale => ({
  country: locale.country,
  lang: defaultLocale.lang,
});

export function completeLogout(client: QueryClient, locale: SiteLocale, revision?: number) {
  const market = identityLocale(locale);
  const current = client.getQueryData<SessionResponse>(sessionQueryKey(market));
  if (!current) return;
  if (current.session_revision === revision) return changeIdentity(client);
  // A refresh may have observed the logout before the POST completed. Keep
  // that guest response and clear other markets, but never reset a new login.
  if (!current.authenticated && !current.company && !current.admin) {
    return changeIdentity(client, { locale: market, session: current });
  }
}

export function completeProviderJoin(
  client: QueryClient,
  confirmed: ConfirmedSession,
  expected: number,
) {
  const current = client.getQueryData<SessionResponse>(sessionQueryKey(confirmed.locale));
  if (!confirmed.session.provider || current?.session_revision !== expected) return false;
  void changeIdentity(client, confirmed);
  return true;
}

export const dataKey = ["data"] as const;
const privateDataKey = [...dataKey, "private"] as const;
export const dataKeys = {
  requests: [...privateDataKey, "requests"],
  bookings: [...privateDataKey, "bookings"],
  companies: [...dataKey, "companies"],
} as const;
// Reset every localized session and owner-bound result. Public catalogs survive owner changes.
export function changeIdentity(client: QueryClient, confirmed?: ConfirmedSession) {
  const current = confirmed && cacheSession(client, confirmed);
  return Promise.all([
    client.resetQueries({ queryKey: sessionKey, predicate: (query) => query !== current }),
    client.resetQueries({ queryKey: privateDataKey }),
  ]);
}

function cacheSession(client: QueryClient, { locale, session }: ConfirmedSession) {
  const key = sessionQueryKey(locale);
  void client.cancelQueries({ queryKey: key, exact: true });
  client.setQueryData(key, session);
  return client.getQueryCache().find({ queryKey: key, exact: true });
}

export function refreshRequestHistory(client: QueryClient) {
  client.removeQueries({ queryKey: sessionKey, type: "inactive" });
  void client.invalidateQueries({ queryKey: sessionKey });
  void client.invalidateQueries({ queryKey: dataKeys.requests });
}
