import type { LanguageMenuProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { Globe2 } from "lucide-react";
import { LanguageLinks } from "@/features/location/LanguageLinks";
import { useTranslation } from "react-i18next";
import { languages } from "@/shared/i18n/glossary";
import { Dropdown } from "@/shared/ui";
import styles from "./LocaleMenu.module.scss";

export function LanguageMenu({ lang, classNames }: LanguageMenuProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  return (
    <Dropdown
      icon={<Globe2 />}
      classNames={s}
      aria-label={t("language") + " " + languages[lang]}
      label={<span className={s.language}>{lang.toUpperCase()}</span>}
    >
      <LanguageLinks classNames={s} lang={lang} />
    </Dropdown>
  );
}
