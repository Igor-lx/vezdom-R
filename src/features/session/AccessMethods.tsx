import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { focusWithoutScroll } from "@/shared/focus";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Input, LabeledDivider, linkStyles } from "@/shared/ui";
import { isSixDigitCode, requiredEmail, requiredText } from "@/shared/validation/fields";
import { EmailCodeStep } from "./EmailCodeStep";
import { RegistrationAgreement } from "./RegistrationAgreement";
import type { AccessFields, AccessMethodsProps, ActiveDelivery } from "./types";
import styles from "./AccessMethods.module.scss";

export function AccessMethods({
  mode,
  children,
  defaultEmail = "",
  onRegister,
  onTelegram,
  onRequestCode,
  onEmail,
  classNames,
}: AccessMethodsProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dividerClasses = useRootClass(s.divider);
  const fieldClasses = useRootClass(s.field);
  const [delivery, setDelivery] = useState<ActiveDelivery>(null);
  const [accepted, setAccepted] = useState(false);
  const registering = mode === "register";
  const telegram = useRef<HTMLButtonElement>(null);
  const returning = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (delivery || !returning.current) return;
    returning.current = false;
    focusWithoutScroll(telegram.current);
  }, [delivery]);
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
  const blocked = request.isPending || (registering && !accepted);
  const submit = handleSubmit(({ email, code }) => {
    if (blocked) return;
    if (!delivery) request.mutate(email);
    else if (!isSixDigitCode(code) || !onEmail({ email: delivery.email, code }))
      setError("code", { type: "validate" }, { shouldFocus: true });
  });

  function changeEmail() {
    returning.current = true;
    request.reset();
    reset();
    setDelivery(null);
  }

  return (
    <>
      {!delivery && registering && (
        <>
          {children}
          <RegistrationAgreement
            checked={accepted}
            onChange={setAccepted}
            disabled={request.isPending}
          />
        </>
      )}
      <form
        className={s.form}
        data-mode={mode}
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
            submitLabel={t(registering ? "auth.sign_up" : "auth.sign_in")}
            onChangeEmail={changeEmail}
            onResend={() => request.mutate(delivery.email)}
            classNames={classNames}
          />
        ) : (
          <>
            <Button ref={telegram} className={s.telegram} onClick={onTelegram} disabled={blocked}>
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
            <Button type="submit" disabled={blocked} loading={request.isPending}>
              {t("auth.email")}
            </Button>
            {!registering && onRegister && (
              <p className={s.switchMode}>
                {t("auth.no_account")}{" "}
                <Button
                  className={s.switchAction}
                  classNames={linkStyles}
                  onClick={onRegister}
                  disabled={request.isPending}
                >
                  {t("auth.sign_up")}
                </Button>
              </p>
            )}
          </>
        )}
      </form>
    </>
  );
}
