import { useId } from "react";
import { Trans, useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSectionPages } from "@/shared/navigation/useSectionPages";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Checkbox, Link } from "@/shared/ui";
import type { RegistrationAgreementProps } from "./types";
import styles from "./RegistrationAgreement.module.scss";

export function RegistrationAgreement({
  checked,
  onChange,
  disabled,
  classNames,
}: RegistrationAgreementProps) {
  const { t } = useTranslation("terms");
  const controlId = useId();
  const statementId = useId();
  const s = useStyleMap(styles, classNames);
  const pages = useSectionPages();
  const locale = useSiteLocale();
  const terms = href(pages.termsOfUse, locale);
  const privacy = href(pages.privacy, locale);
  // Keep links outside native labels so opening either document never toggles the checkbox.
  return (
    <div className={s.acceptance}>
      <Checkbox
        id={controlId}
        label={null}
        aria-labelledby={statementId}
        required
        disabled={disabled}
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span id={statementId}>
        <Trans
          t={t}
          i18nKey="auth.accept_terms"
          components={{
            lead: <label className={s.lead} htmlFor={controlId} />,
            text: <label htmlFor={controlId} />,
            ending: <span className={s.ending} />,
            termsLink: <Link to={terms} target="_blank" className={s.link} />,
            policyLink: <Link to={privacy} target="_blank" className={s.link} />,
          }}
        />
      </span>
    </div>
  );
}
