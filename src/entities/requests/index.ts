import { queryOptions } from "@tanstack/react-query";
import { dataKeys } from "@/services/sessionCache";

export async function fetchRequests(signal: AbortSignal) {
  const { api } = await import("@/services/api");
  return (await api.requests(signal)).requests;
}

export const requestListOptions = queryOptions({
  queryKey: dataKeys.requests,
  queryFn: ({ signal }) => fetchRequests(signal),
});
