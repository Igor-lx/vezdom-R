import type { LanguageMenuProps, LanguageLinksProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { Check, Globe2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { languages, languageCodes } from "@/shared/i18n/glossary";
import { localize } from "@/shared/config/locale";
import { Dropdown, Link } from "@/shared/ui";
import styles from "./Header.module.scss";

const languageStyles = { icon: styles.languageIcon };

function LanguageLinks({ lang, classNames }: LanguageLinksProps) {
  const location = useLocation();
  return (
    <>
      {languageCodes.map((code) => (
        <Link
          className={classNames?.link}
          key={code}
          to={localize(location, { lang: code })}
          lang={code === "me" ? "cnr-Latn" : code}
        >
          {languages[code]}
          {code === lang && <Check className={classNames?.check} aria-hidden="true" />}
        </Link>
      ))}
    </>
  );
}

export function LanguageMenu({ lang, classNames }: LanguageMenuProps) {
  const s = useStyleMap(languageStyles, classNames);
  const { t } = useTranslation();
  return (
    <Dropdown
      icon={<Globe2 />}
      classNames={s}
      aria-label={t("language") + " " + languages[lang]}
      label={<span>{lang.toUpperCase()}</span>}
    >
      <LanguageLinks classNames={classNames} lang={lang} />
    </Dropdown>
  );
}
