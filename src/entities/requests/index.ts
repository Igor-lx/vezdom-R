import { queryOptions, skipToken } from "@tanstack/react-query";
import { privateQuery } from "@/services/sessionCache";
import type { ResolvedDataScope } from "@/services/types";
import type { Country } from "@/shared/config/types";
export { useCreateRequest } from "./useCreateRequest";

export function requestStatusKey(status: string) {
  switch (status) {
    case "received":
    case "proposal":
    case "completed":
      return `request.status.${status}` as const;
    default:
      return "request.status.unknown";
  }
}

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
