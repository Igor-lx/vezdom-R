import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Language } from "@/shared/config/routes";

export function useSession(lang: Language) {
  return useQuery({
    queryKey: ["session", lang],
    queryFn: async ({ signal }) => {
      const { api } = await import("@/services/api");
      return api.session(lang, signal);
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
