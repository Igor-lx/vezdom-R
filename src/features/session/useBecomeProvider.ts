import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { hasProviderRole, useSessionSelection, type Session } from "@/entities/session";
import { completeProviderJoin, identityLocale } from "@/services/sessionCache";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { GuestAccessContext } from "./accessContext";

function customerRevision(session: Session) {
  return session.identity === "account" && !hasProviderRole(session) ? session.revision : undefined;
}

export function useBecomeProvider() {
  const guest = useContext(GuestAccessContext);
  const locale = useSiteLocale();
  const navigate = useNavigate();
  const client = useQueryClient();
  const state = useSessionSelection(customerRevision, !guest);
  const revision = state.status === "ready" ? state.value : undefined;
  // Both entry points share one pending operation for this account.
  const mutationKey = ["becomeProvider", revision];
  const pending = useIsMutating({ mutationKey }) > 0;
  const join = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async (expected: number) => {
      const { api } = await import("@/services/api");
      const market = identityLocale(locale);
      const session = await api.becomeProvider(market, expected);
      return completeProviderJoin(client, { locale: market, session }, expected);
    },
  });
  function upgrade() {
    if (revision === undefined || client.isMutating({ mutationKey })) return;
    join.mutate(revision, {
      onSuccess(confirmed) {
        if (confirmed) void navigate(href("profile", locale));
      },
    });
  }
  return {
    start: guest?.provider.onSignIn ?? (revision === undefined ? undefined : upgrade),
    opensDialog: Boolean(guest),
    pending,
    failed: join.isError || join.data === false,
  };
}
