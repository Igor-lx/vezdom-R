import type { QueryClient } from "@tanstack/react-query";
import type { SiteLocale } from "@/shared/config/types";
import type { ResolvedDataScope, PrivateSource, SessionResponse } from "./types";

export const sessionKey = ["session"] as const;
// Account identity is global. Only the diagnostic preview uses localized cabinet URLs.
export const sessionQueryKey = (locale?: SiteLocale) =>
  [...sessionKey, locale ?? "identity"] as const;

export function completeLogout(client: QueryClient, revision: number) {
  const current = client.getQueryData<SessionResponse>(sessionQueryKey());
  if (!current) return;
  if (current.session_revision === revision) return changeIdentity(client);
  // A refresh may have observed the logout before the POST completed. Keep
  // that guest response and clear other markets, but never reset a new login.
  if (!current.authenticated && !current.company && !current.admin) {
    return changeIdentity(client, current);
  }
}

export function completeProviderChange(
  client: QueryClient,
  confirmed: SessionResponse,
  expected: number,
) {
  const current = client.getQueryData<SessionResponse>(sessionQueryKey());
  if (
    !confirmed.provider ||
    current?.session_revision !== expected ||
    current.data_scope !== confirmed.data_scope
  )
    return false;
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

export function privateQuery(source: PrivateSource, scope: ResolvedDataScope) {
  return {
    queryKey: [...dataKeys[source], scope] as const,
    enabled: scope !== null,
    gcTime: 0,
  };
}
// Reset every localized session and owner-bound result. Public catalogs survive owner changes.
export function changeIdentity(client: QueryClient, confirmed?: SessionResponse) {
  const current = confirmed && cacheSession(client, confirmed);
  return Promise.all([
    client.resetQueries({ queryKey: sessionKey, predicate: (query) => query !== current }),
    // The new scope starts its own read. Never refetch the previous owner's active key.
    client.cancelQueries({ queryKey: privateDataKey }),
    client.removeQueries({ queryKey: privateDataKey, type: "inactive" }),
  ]);
}

function cacheSession(client: QueryClient, session: SessionResponse) {
  const key = sessionQueryKey();
  void client.cancelQueries({ queryKey: key, exact: true });
  client.setQueryData(key, session);
  return client.getQueryCache().find({ queryKey: key, exact: true });
}

export function refreshRequestHistory(client: QueryClient) {
  client.removeQueries({ queryKey: sessionKey, type: "inactive" });
  void client.invalidateQueries({ queryKey: sessionKey });
  void client.invalidateQueries({ queryKey: dataKeys.requests });
}
