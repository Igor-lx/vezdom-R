import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSectionPages } from "@/shared/navigation/useSectionPages";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Input, LabeledDivider, Link } from "@/shared/ui";
import { isSixDigitCode, requiredEmail, requiredText } from "@/shared/validation/fields";
import { EmailCodeStep } from "./EmailCodeStep";
import type { AccessFields, AccessMethodsProps, ActiveDelivery } from "./types";
import styles from "./AccessMethods.module.scss";

export function AccessMethods({
  registration,
  defaultEmail = "",
  onTelegram,
  onRequestCode,
  onEmail,
  classNames,
}: AccessMethodsProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dividerClasses = useRootClass(s.divider);
  const fieldClasses = useRootClass(s.field);
  const locale = useSiteLocale();
  const pages = useSectionPages();
  const [delivery, setDelivery] = useState<ActiveDelivery>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AccessFields>({ defaultValues: { email: defaultEmail, code: "" } });

  const request = useMutation({
    mutationFn: onRequestCode,
    retry: false,
    onSuccess(receipt, email) {
      // Each delivery starts a new submission cycle, including a successful resend.
      reset({ email, code: "" });
      setDelivery({ ...receipt, email, resent: Boolean(delivery) });
    },
  });
  const submit = handleSubmit(({ email, code }) => {
    if (request.isPending) return;
    if (!delivery) request.mutate(email);
    else if (!isSixDigitCode(code) || !onEmail({ email: delivery.email, code }))
      setError("code", { type: "validate" }, { shouldFocus: true });
  });

  function changeEmail() {
    request.reset();
    reset();
    setDelivery(null);
  }

  return (
    <>
      {!delivery && registration?.options}
      <form
        className={s.form}
        data-step={delivery ? "code" : "email"}
        onSubmit={submit}
        noValidate
        autoComplete="off"
      >
        {delivery ? (
          <EmailCodeStep
            delivery={delivery}
            field={register("code", requiredText)}
            error={
              errors.code &&
              t(errors.code.type === "required" ? "auth.code_required" : "auth.wrong_code")
            }
            pending={request.isPending}
            failed={request.isError}
            submitLabel={t(registration ? "auth.sign_up" : "auth.sign_in")}
            onChangeEmail={changeEmail}
            onResend={() => request.mutate(delivery.email)}
            classNames={classNames}
          />
        ) : (
          <>
            <Button className={s.telegram} onClick={onTelegram} disabled={request.isPending}>
              {t("auth.telegram")}
            </Button>
            <LabeledDivider classNames={dividerClasses}>{t("auth.or")}</LabeledDivider>
            <Input
              key="email"
              className={s.input}
              classNames={fieldClasses}
              label={t("auth.email_label")}
              type="email"
              onInput={request.isError ? () => request.reset() : undefined}
              autoComplete="email"
              readOnly={request.isPending}
              required
              reserveMessage
              error={
                errors.email &&
                t(errors.email.type === "required" ? "auth.email_required" : "auth.invalid_email")
              }
              {...register("email", requiredEmail)}
            />
            {request.isError && (
              <p role="alert" className={s.failure}>
                {t("auth.send_failed")}
              </p>
            )}
            <Button type="submit" loading={request.isPending}>
              {t("auth.email")}
            </Button>
            {registration && <div className={s.afterSubmit}>{registration.hint}</div>}
            <Link to={href(pages.privacy, locale)} target="_blank" className={s.link}>
              {t("privacy.title")}
            </Link>
          </>
        )}
      </form>
    </>
  );
}
