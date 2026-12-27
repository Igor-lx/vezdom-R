import { useQuery } from "@tanstack/react-query";
import { dataKeys } from "@/services/sessionCache";
import { fetchRequests } from "@/entities/requests";
import { api } from "@/services/api";
import type { ListProps } from "./types";
import { Preview } from "./Preview";

export function List({ source, classNames }: ListProps) {
  const query = useQuery({
    queryKey: dataKeys[source],
    queryFn: async ({ signal }) => {
      switch (source) {
        case "requests":
          return fetchRequests(signal);
        case "companies":
          return (await api.companies(signal)).companies;
        case "bookings":
          return (await api.bookings(signal)).bookings;
      }
    },
  });
  return <Preview query={query} classNames={classNames} />;
}
