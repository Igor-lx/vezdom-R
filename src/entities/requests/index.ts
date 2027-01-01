import { queryOptions, skipToken } from "@tanstack/react-query";
import { privateQuery } from "@/services/sessionCache";
import type { ResolvedDataScope } from "@/services/types";
import type { Country } from "@/shared/config/types";

export async function fetchRequests(country: Country, signal: AbortSignal) {
  const { api } = await import("@/services/api");
  return (await api.requests(country, signal)).requests;
}

export function requestListOptions(scope: ResolvedDataScope) {
  return queryOptions({
    ...privateQuery("requests", scope),
    queryFn: scope ? ({ signal }) => fetchRequests(scope.country, signal) : skipToken,
  });
}
