import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeLogout } from "@/services/sessionCache";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { ActiveSession, SignedInSession } from "./types";

const logoutMethod = {
  personal: "logout",
  company: "logoutCompany",
  manager: "logoutManager",
} as const;

async function signOut({ scope, revision }: SignedInSession) {
  const { api } = await import("@/services/api");
  return api[logoutMethod[scope]](revision);
}

export function useLogout(active: ActiveSession) {
  const client = useQueryClient();
  const locale = useSiteLocale();
  return useMutation({
    mutationKey: ["logout", active?.scope, active?.revision],
    mutationFn: signOut,
    onSuccess: (_, user) => completeLogout(client, locale, user.revision),
  });
}
