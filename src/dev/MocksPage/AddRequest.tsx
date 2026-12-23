import type { AddRequestProps, RequestFields } from "./types";
import { sessionKey } from "@/entities/session";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { demoCities } from "../cities";
import { useStyleMap } from "@/shared/styles";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Input } from "@/shared/ui";
import { api } from "@/services/api";
import styles from "./MocksPage.module.scss";

export function AddRequest({ disabled, classNames }: AddRequestProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const { country, lang } = useSiteLocale();
  const placeholders = useCountryPlaceholders();
  const client = useQueryClient();
  const { register, handleSubmit, reset } = useForm<RequestFields>();
  const mutation = useMutation({
    mutationFn: ({ message, city }: RequestFields) =>
      api.createRequest({
        message: message.trim(),
        language: lang,
        category: "home",
        city: city.trim() || demoCities[country][0],
        request_key: crypto.randomUUID(),
      }),
    onSuccess: () => {
      reset();
      client.removeQueries({ queryKey: sessionKey, type: "inactive" });
      void client.invalidateQueries({ queryKey: sessionKey });
      void client.invalidateQueries({ queryKey: ["data", "requests"] });
    },
  });
  return (
    <form className={s.form} onSubmit={handleSubmit((fields) => mutation.mutate(fields))}>
      <Input
        label={t("testRequest")}
        placeholder={t("sampleRequest")}
        {...register("message")}
        required
        pattern=".*\S.*"
        disabled={mutation.isPending}
      />
      <Input
        label={t("city", { ns: "translation" })}
        placeholder={placeholders.city}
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
