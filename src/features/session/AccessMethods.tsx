import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Input, LabeledDivider, Link, linkStyles } from "@/shared/ui";
import type { AccessFields, AccessMethodsProps, AccessStep } from "./types";
import styles from "./AccessMethods.module.scss";

export function AccessMethods({
  registration,
  defaultEmail = "",
  onTelegram,
  onEmail,
  classNames,
}: AccessMethodsProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dividerClasses = useRootClass(s.divider);
  const locale = useSiteLocale();
  const [step, setStep] = useState<AccessStep>("email");
  const enterCode = step === "code";
  const submitLabel = enterCode ? (registration ? "auth.sign_up" : "auth.sign_in") : "auth.email";
  const {
    register,
    handleSubmit,
    resetField,
    setError,
    formState: { errors },
  } = useForm<AccessFields>({ defaultValues: { email: defaultEmail, code: "" } });

  const submit = handleSubmit((fields) => {
    if (!enterCode) setStep("code");
    else if (!onEmail({ ...fields, code: fields.code.trim() }))
      setError("code", { type: "validate" }, { shouldFocus: true });
  });

  return (
    <>
      {!enterCode && registration?.options}
      <form className={s.form} data-step={step} onSubmit={submit} autoComplete="off">
        {enterCode ? (
          <Input
            key="code"
            label={t("auth.email_code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            reserveMessage
            className={s.input}
            required
            error={errors.code && t("auth.wrong_code")}
            {...register("code")}
          />
        ) : (
          <>
            <Button className={s.telegram} onClick={onTelegram}>
              {t("auth.telegram")}
            </Button>
            <LabeledDivider classNames={dividerClasses}>{t("auth.or")}</LabeledDivider>
            <Input
              key="email"
              className={s.input}
              label={t("auth.email_label")}
              type="email"
              required
              {...register("email")}
            />
          </>
        )}
        <Button type="submit">{t(submitLabel)}</Button>
        {!enterCode && registration && <div className={s.afterSubmit}>{registration.hint}</div>}
        {enterCode ? (
          <Button
            className={s.changeEmail}
            classNames={linkStyles}
            onClick={() => {
              resetField("code");
              setStep("email");
            }}
          >
            {t("auth.change_email")}
          </Button>
        ) : (
          <Link to={href("privacy", locale)} target="_blank" className={s.link}>
            {t("privacy.title")}
          </Link>
        )}
      </form>
    </>
  );
}
