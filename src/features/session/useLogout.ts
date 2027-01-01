import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeLogout } from "@/services/sessionCache";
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
  return useMutation({
    mutationKey: ["logout", active?.scope, active?.revision],
    mutationFn: signOut,
    onSuccess: (_, user) => completeLogout(client, user.revision),
  });
}
