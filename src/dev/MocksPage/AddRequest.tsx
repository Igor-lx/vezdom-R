import type { AddRequestProps, RequestFields } from "./types";
import { refreshRequestHistory } from "@/services/sessionCache";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { demoCities } from "../cities";
import { useStyleMap } from "@/shared/styles";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Input } from "@/shared/ui";
import { requiredText } from "@/shared/validation/fields";
import { api } from "@/services/api";
import styles from "./MocksPage.module.scss";

export function AddRequest({ revision, disabled, classNames }: AddRequestProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const { country, lang } = useSiteLocale();
  const placeholders = useCountryPlaceholders();
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestFields>();
  const mutation = useMutation({
    mutationFn: api.createRequest,
    onSuccess: () => {
      reset();
      refreshRequestHistory(client);
    },
  });
  const submit = handleSubmit((fields) => {
    if (disabled || mutation.isPending) return;
    const message = fields.message;
    const city = fields.city.trim() || demoCities[country][0];
    const previous = mutation.isError && mutation.variables;
    // Keep the entire normalized draft on an uncertain retry, even after a language switch.
    if (
      previous &&
      previous.country === country &&
      previous.message === message &&
      previous.city === city
    ) {
      mutation.mutate(previous);
      return;
    }
    const request = {
      country,
      message,
      city,
      language: lang,
      category: "home",
      session_revision: revision,
      request_key: crypto.randomUUID(),
    };
    mutation.mutate(request);
  });
  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <Input
        label={t("testRequest")}
        placeholder={t("sampleRequest")}
        {...register("message", requiredText)}
        required
        reserveMessage
        error={errors.message && t("requestRequired")}
        disabled={mutation.isPending}
      />
      <Input
        label={t("city", { ns: "translation" })}
        placeholder={placeholders.city}
        reserveMessage
        {...register("city")}
        disabled={mutation.isPending}
      />
      <Button type="submit" loading={mutation.isPending} disabled={disabled}>
        {t("add")}
      </Button>
      {mutation.isError && <span role="alert">{t("createError")}</span>}
    </form>
  );
}
