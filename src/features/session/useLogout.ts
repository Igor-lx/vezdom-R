import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sessionKey, type LogoutScope } from "@/entities/session";

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (scope: LogoutScope) => {
      const { api } = await import("@/services/api");
      const logout = {
        personal: api.logout,
        manager: api.logoutManager,
        company: api.logoutCompany,
      };
      return logout[scope]();
    },
    onSuccess: async () => {
      await Promise.all([
        client.resetQueries({ queryKey: sessionKey }),
        client.resetQueries({ queryKey: ["data"] }),
      ]);
    },
  });
}
