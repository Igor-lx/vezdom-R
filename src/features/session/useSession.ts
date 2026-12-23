import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";

export function useSession() {
  const locale = useSiteLocale();
  return useQuery({
    queryKey: ["session", locale],
    queryFn: async ({ signal }) => {
      const { api } = await import("@/services/api");
      return api.session(locale, signal);
    },
    // Until the server is connected the production shell stays signed out.
    enabled: __DEV_TOOLS__,
    staleTime: Infinity,
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { api } = await import("@/services/api");
      return api.logout();
    },
    onSuccess: () => client.resetQueries(),
  });
}
