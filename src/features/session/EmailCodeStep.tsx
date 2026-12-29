import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, Input, linkStyles } from "@/shared/ui";
import { ResendCode } from "./ResendCode";
import type { EmailCodeStepProps } from "./types";
import styles from "./AccessMethods.module.scss";

export function EmailCodeStep({
  delivery,
  field,
  invalid,
  submitLabel,
  pending,
  failed,
  onChangeEmail,
  onResend,
  classNames,
}: EmailCodeStepProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const destination = useId();
  return (
    <>
      <p className={s.delivery} id={destination} role="status">
        {t(delivery.resent ? "auth.code_resent" : "auth.code_sent")}
        <strong className={s.address} dir="ltr">
          {delivery.email}
        </strong>
      </p>
      <Input
        label={t("auth.email_code")}
        aria-describedby={destination}
        inputMode="numeric"
        autoComplete="one-time-code"
        reserveMessage
        className={s.input}
        required
        readOnly={pending}
        error={invalid && t("auth.wrong_code")}
        {...field}
      />
      <Button type="submit" disabled={pending}>
        {submitLabel}
      </Button>
      <Button
        className={s.changeEmail}
        classNames={linkStyles}
        onClick={onChangeEmail}
        disabled={pending}
      >
        {t("auth.change_email")}
      </Button>
      <div className={s.help}>
        <strong>{t("auth.no_email")}</strong>
        <p>{t("auth.check_spam")}</p>
        <ResendCode
          key={delivery.resendAt}
          resendAt={delivery.resendAt}
          pending={pending}
          onResend={onResend}
          className={s.resend}
        />
        {failed && (
          <p role="alert" className={s.failure}>
            {t("auth.send_failed")}
          </p>
        )}
      </div>
    </>
  );
}
