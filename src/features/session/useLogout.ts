import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sessionKey, type LogoutScope } from "@/entities/session";
import type { ActiveSession, SessionControlProps } from "./types";

export function useLogout(active: ActiveSession, onSignedOut: SessionControlProps["onSignedOut"]) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: ["logout", active?.scope],
    mutationFn: async (target: LogoutScope) => {
      const { api } = await import("@/services/api");
      const logout = {
        personal: api.logout,
        manager: api.logoutManager,
        company: api.logoutCompany,
      };
      return logout[target]();
    },
    onSuccess: async () => {
      onSignedOut?.();
      await Promise.all([
        client.resetQueries({ queryKey: sessionKey }),
        client.resetQueries({ queryKey: ["data"] }),
      ]);
    },
  });
}
