import { useId } from "react";
import { focusWithoutScroll } from "@/shared/focus";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Input, linkStyles } from "@/shared/ui";
import { ResendCode } from "./ResendCode";
import type { EmailCodeStepProps } from "./types";
import styles from "./AccessMethods.module.scss";

export function EmailCodeStep({
  delivery,
  field,
  error,
  submitLabel,
  pending,
  failed,
  onChangeEmail,
  onResend,
  classNames,
}: EmailCodeStepProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const fieldClasses = useRootClass(s.field);
  const destination = useId();
  return (
    <>
      <p
        className={s.delivery}
        id={destination}
        role="status"
        tabIndex={-1}
        ref={focusWithoutScroll}
      >
        {t(delivery.resent ? "auth.code_resent" : "auth.code_sent")}
        <strong className={s.address} dir="ltr">
          <span data-selection="value">{delivery.email}</span>
        </strong>
      </p>
      <Input
        label={t("auth.email_code")}
        aria-describedby={destination}
        inputMode="numeric"
        autoComplete="one-time-code"
        reserveMessage
        className={s.input}
        classNames={fieldClasses}
        required
        readOnly={pending}
        error={error}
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
          classNames={classNames}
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
