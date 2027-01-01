import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { canAccess, mapSession } from "@/entities/session";
import { completeProviderChange } from "@/services/sessionCache";
import { href } from "@/shared/config/routes";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { ActiveProviderScope, ProviderOperation } from "./types";

const destinations = { becomeProvider: "profile", submitProviderProfile: "provider" } as const;

// Neither the role nor the review belongs to a particular country.
export const providerChangeKey = (operation: ProviderOperation, account: ActiveProviderScope) =>
  [operation, account] as const;

export function useProviderChange(
  operation: ProviderOperation,
  account: ActiveProviderScope,
  onSettled?: VoidFunction,
) {
  const locale = useSiteLocale();
  const currentLocale = useRef(locale);
  useIsomorphicLayoutEffect(() => {
    currentLocale.current = locale;
  }, [locale]);
  const navigate = useNavigate();
  const client = useQueryClient();
  const target = destinations[operation];
  const mutationKey = providerChangeKey(operation, account);
  const mutation = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async (expected: number) => {
      const { api } = await import("@/services/api");
      const session = await api[operation](locale, expected);
      return (
        completeProviderChange(client, session, expected) && canAccess(mapSession(session), target)
      );
    },
  });
  function submit() {
    if (!account || client.isMutating({ mutationKey, exact: true })) return;
    mutation.mutate(account.revision, {
      onSuccess(confirmed) {
        const destination = currentLocale.current;
        if (confirmed && destination.country === locale.country)
          void navigate(href(target, destination));
      },
      onSettled,
    });
  }
  return {
    submit,
    pending: mutation.isPending,
    failed: mutation.isError || mutation.data === false,
  };
}
