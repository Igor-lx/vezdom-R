import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Input, Link, linkStyles } from "@/shared/ui";
import type { AccessFields, AccessMethodsProps } from "./types";
import styles from "./AccessMethods.module.scss";

export function AccessMethods({
  defaultEmail = "",
  codeHint,
  onTelegram,
  onEmail,
  classNames,
}: AccessMethodsProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const locale = useSiteLocale();
  const [enterCode, setEnterCode] = useState(false);
  const {
    register,
    handleSubmit,
    resetField,
    setError,
    formState: { errors },
  } = useForm<AccessFields>({ defaultValues: { email: defaultEmail, code: "" } });

  const submit = handleSubmit((fields) => {
    if (!enterCode) setEnterCode(true);
    else if (!onEmail(fields)) setError("code", { type: "validate" }, { shouldFocus: true });
  });

  return (
    <form className={s.form} onSubmit={submit} autoComplete="off">
      {enterCode ? (
        <Input
          key="code"
          label={t("auth.email_code")}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          required
          hint={codeHint}
          error={errors.code && t("auth.wrong_code")}
          {...register("code")}
        />
      ) : (
        <>
          <Button onClick={onTelegram}>{t("auth.telegram")}</Button>
          <span className={s.divider}>{t("auth.or")}</span>
          <Input
            key="email"
            label={t("auth.email_label")}
            type="email"
            required
            {...register("email")}
          />
        </>
      )}
      <Button type="submit" variant={enterCode ? "primary" : "outline"}>
        {t(enterCode ? "auth.continue" : "auth.send_code")}
      </Button>
      {enterCode && (
        <Button
          classNames={linkStyles}
          onClick={() => {
            resetField("code");
            setEnterCode(false);
          }}
        >
          {t("auth.change_email")}
        </Button>
      )}
      <Link to={href("privacy", locale)} target="_blank" className={s.link}>
        {t("privacy", { ns: "translation" })}
      </Link>
    </form>
  );
}
