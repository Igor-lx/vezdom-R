import { useMutationState, useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { useNavigate } from "react-router-dom";
import {
  canAccess,
  mapSession,
  hasProviderRole,
  useSessionSelection,
  type Session,
} from "@/entities/session";
import { completeProviderJoin } from "@/services/sessionCache";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { GuestAccessContext } from "./accessContext";

function customerScope(session: Session) {
  return session.identity === "account" && !hasProviderRole(session)
    ? { revision: session.revision, owner: session.dataScope }
    : null;
}

export function useBecomeProvider() {
  const guest = useContext(GuestAccessContext);
  const locale = useSiteLocale();
  const currentLocale = useRef(locale);
  useIsomorphicLayoutEffect(() => {
    currentLocale.current = locale;
  }, [locale]);
  const navigate = useNavigate();
  const client = useQueryClient();
  const state = useSessionSelection(customerScope, !guest);
  const customer = state.status === "ready" ? state.value : null;
  // The role belongs to the account. Changing markets cannot start a second upgrade.
  const mutationKey = ["becomeProvider", customer] as const;
  // Both buttons observe the latest attempt, including a retry from the other button.
  const attempts = useMutationState({
    filters: { mutationKey, exact: true },
    select: ({ state }) => (state.data === false ? "error" : state.status),
  });
  const status = attempts.at(-1);
  const join = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async (expected: number) => {
      const { api } = await import("@/services/api");
      const session = await api.becomeProvider(locale, expected);
      return (
        completeProviderJoin(client, session, expected) && canAccess(mapSession(session), "profile")
      );
    },
  });
  function upgrade() {
    if (!customer || client.isMutating({ mutationKey })) return;
    join.mutate(customer.revision, {
      onSuccess(confirmed) {
        const destination = currentLocale.current;
        if (confirmed && destination.country === locale.country)
          void navigate(href("profile", destination));
      },
    });
  }
  return {
    start: guest?.provider.onSignIn ?? (customer ? upgrade : undefined),
    opensDialog: Boolean(guest),
    pending: status === "pending",
    failed: status === "error",
  };
}
