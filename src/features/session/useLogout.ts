import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changeIdentity, isCurrentSession } from "@/services/sessionCache";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { ActiveSession, SessionControlProps, SignedInSession } from "./types";

const logoutMethod = {
  personal: "logout",
  company: "logoutCompany",
  manager: "logoutManager",
} as const;

async function signOut({ scope, revision }: SignedInSession) {
  const { api } = await import("@/services/api");
  return api[logoutMethod[scope]](revision);
}

export function useLogout(active: ActiveSession, onSignedOut: SessionControlProps["onSignedOut"]) {
  const client = useQueryClient();
  const locale = useSiteLocale();
  return useMutation({
    mutationKey: ["logout", active?.scope, active?.revision],
    mutationFn: signOut,
    onSuccess: async (_, user) => {
      if (!isCurrentSession(client, locale, user.revision)) return;
      onSignedOut?.();
      await changeIdentity(client);
    },
  });
}
