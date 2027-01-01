import type { AddRequestProps, RequestFields } from "./types";
import { useCreateRequest } from "@/entities/requests";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { demoCities } from "../cities";
import { useStyleMap } from "@/shared/styles";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Input } from "@/shared/ui";
import { requiredText } from "@/shared/validation/fields";
import styles from "./MocksPage.module.scss";

export function AddRequest({ revision, disabled, classNames }: AddRequestProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const { country } = useSiteLocale();
  const placeholders = useCountryPlaceholders();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestFields>();
  const mutation = useCreateRequest(disabled ? null : revision, () => reset());
  const submit = handleSubmit((fields) => {
    const message = fields.message;
    const city = fields.city.trim() || demoCities[country][0];
    mutation.submit({ message, city, category: "home" });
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
        disabled={mutation.pending}
      />
      <Input
        label={t("city", { ns: "translation" })}
        placeholder={placeholders.city}
        reserveMessage
        {...register("city")}
        disabled={mutation.pending}
      />
      <Button type="submit" loading={mutation.pending} disabled={disabled}>
        {t("add")}
      </Button>
      {mutation.failed && <span role="alert">{t("createError")}</span>}
    </form>
  );
}
