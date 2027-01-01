import { useCallback, useMemo, useRef, type FormEventHandler } from "react";
import { useForm } from "react-hook-form";
import { useSessionSelection } from "@/entities/session";
import { useCreateRequest } from "@/entities/requests";
import { acceptsCurrency } from "@/shared/config/countries";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { initialFields, selectRequester } from "./model";
import type { RequestFields } from "./types";

const preventSubmit: FormEventHandler<HTMLFormElement> = (event) => event.preventDefault();

export function useRequestForm() {
  const session = useSessionSelection(selectRequester);
  const account = session.status === "ready" ? session.value : null;
  const { country } = useSiteLocale();
  const defaults = useMemo(() => initialFields(country), [country]);
  const {
    register,
    control,
    setValue,
    getValues,
    handleSubmit,
    reset,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<RequestFields>({
    defaultValues: defaults,
  });
  const details = useRef<HTMLDetailsElement>(null);
  const resetDraft = useCallback(() => {
    reset(defaults);
    if (details.current) details.current.open = false;
  }, [reset, defaults]);
  const { submit, pending, sent, failed, clear } = useCreateRequest(
    account?.revision ?? null,
    resetDraft,
  );
  const clearForm = useCallback(() => {
    resetDraft();
    clear();
  }, [resetDraft, clear]);
  const owner = account?.owner;
  const previous = useRef(owner);
  const market = useRef(country);
  // Let a guest continue typing after sign-in. Never pass a private draft to the next account.
  useIsomorphicLayoutEffect(() => {
    if (previous.current && previous.current !== owner) {
      clearForm();
    } else if (country !== market.current) {
      resetField("city");
      const [amount, currency] = getValues(["budget", "currency"]);
      resetField("currency", { defaultValue: defaults.currency });
      // Never silently relabel an existing amount in another currency.
      if (amount && acceptsCurrency(country, currency)) setValue("currency", currency);
      else resetField("budget");
      clear();
    }
    previous.current = owner;
    market.current = country;
  }, [owner, country, clearForm, resetField, clear, defaults, getValues, setValue]);

  const send: FormEventHandler<HTMLFormElement> = (event) =>
    handleSubmit(
      ({ category, currency, ...fields }) => {
        if (category && market.current === country && previous.current === owner)
          submit({ ...fields, category, currency: fields.budget ? currency : undefined });
      },
      (invalid) => {
        // Reveal optional fields before React Hook Form focuses the first error.
        if ((invalid.photo || invalid.budget || invalid.currency) && details.current)
          details.current.open = true;
      },
    )(event);
  const busy = pending || isSubmitting;
  const enabled = Boolean(account) && !busy;
  return {
    details,
    register,
    control,
    setValue,
    errors,
    pending,
    enabled,
    sent,
    failed,
    clearForm,
    clearingDisabled: busy,
    onSubmit: enabled ? send : preventSubmit,
    closeReceipt: clear,
  };
}
