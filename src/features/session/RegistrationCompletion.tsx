import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MailCheck, Send } from "lucide-react";
import { focusWithoutScroll } from "@/shared/focus";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import { RegistrationAgreement } from "./RegistrationAgreement";
import type { RegistrationCompletionProps } from "./types";
import styles from "./RegistrationCompletion.module.scss";

const contactMethods = {
  email: {
    icon: MailCheck,
    missing: "auth.missing_email",
  },
  telegram: {
    icon: Send,
    missing: "auth.missing_telegram",
  },
} as const;

export function RegistrationCompletion({
  switchingAccount,
  identity,
  roleChoice,
  onSubmit,
  onBack,
  classNames,
}: RegistrationCompletionProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const [accepted, setAccepted] = useState(false);
  const method = contactMethods[identity.method];
  const ContactIcon = method.icon;
  const backLabel = t(
    switchingAccount ? "auth.choose_another_account" : "auth.change_sign_in_method",
  );
  return (
    <div className={s.root} data-step="complete">
      <div className={s.invitation}>
        <div role="status" tabIndex={-1} ref={focusWithoutScroll}>
          <p>{t(method.missing)}</p>
          <div className={s.identity}>
            <ContactIcon aria-hidden="true" />
            <strong dir={identity.method === "email" ? "ltr" : "auto"} data-selection="value">
              {identity.label}
            </strong>
          </div>
        </div>
        <Button className={s.back} classNames={linkStyles} onClick={onBack}>
          {backLabel}
        </Button>
      </div>
      {roleChoice}
      <div className={s.actions}>
        <RegistrationAgreement checked={accepted} onChange={setAccepted} />
        <Button disabled={!accepted} onClick={onSubmit}>
          {t("auth.sign_up")}
        </Button>
      </div>
    </div>
  );
}
