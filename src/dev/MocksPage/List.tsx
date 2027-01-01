import { useQuery } from "@tanstack/react-query";
import { dataKeys, privateQuery } from "@/services/sessionCache";
import { useDataScope } from "@/entities/session";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { fetchRequests } from "@/entities/requests";
import { api } from "@/services/api";
import type { ListProps } from "./types";
import { Preview } from "./Preview";

export function List({ source, classNames }: ListProps) {
  const scope = useDataScope();
  const { country } = useSiteLocale();
  const query = useQuery<unknown>({
    ...(source === "companies"
      ? { queryKey: [...dataKeys.companies, country] }
      : privateQuery(source, scope)),
    queryFn: async ({ signal }) => {
      switch (source) {
        case "requests":
          return fetchRequests(country, signal);
        case "companies":
          return (await api.companies(country, signal)).companies;
        case "bookings":
          return (await api.bookings(country, signal)).bookings;
      }
    },
  });
  return <Preview query={query} classNames={classNames} />;
}
