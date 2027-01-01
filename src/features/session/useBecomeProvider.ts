import { useMutationState } from "@tanstack/react-query";
import { useContext } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { useSessionSelection, type Session } from "@/entities/session";
import { providerChangeKey, useProviderChange } from "./useProviderChange";
import { GuestAccessContext, ProviderConfirmationContext } from "./accessContext";
import { selectProviderCustomer } from "./model";
import type { ProviderScope } from "./types";

export function useProviderAction() {
  const guest = useContext(GuestAccessContext);
  const confirm = useContext(ProviderConfirmationContext);
  const state = useSessionSelection(selectProviderCustomer, !guest);
  const customer = state.status === "ready" ? state.value : null;
  const attempts = useMutationState({
    filters: { mutationKey: providerChangeKey("becomeProvider", customer), exact: true },
    select: ({ state }) => (state.data === false ? "error" : state.status),
  });
  const status = attempts.at(-1);
  return {
    start: guest?.provider.onSignIn ?? (customer && confirm ? () => confirm(customer) : undefined),
    pending: status === "pending",
    failed: status === "error",
  };
}

function selectConfirmation(session: Session) {
  const customer = selectProviderCustomer(session);
  return customer && { ...customer, name: session.displayName };
}

export function useBecomeProvider(customer: ProviderScope, onClose: VoidFunction) {
  const state = useSessionSelection(selectConfirmation);
  const current = state.status === "ready" ? state.value : null;
  const matches = current?.revision === customer.revision && current.owner === customer.owner;
  const { submit, pending } = useProviderChange("becomeProvider", customer, onClose);
  // Never transfer an open confirmation to another account after a session refresh.
  useIsomorphicLayoutEffect(() => {
    if (!matches && !pending) onClose();
  }, [matches, pending, onClose]);
  return { upgrade: matches && !pending ? submit : undefined, name: current?.name };
}
