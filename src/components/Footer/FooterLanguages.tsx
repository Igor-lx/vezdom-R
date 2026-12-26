import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { LanguageLinks } from "@/features/location/LanguageLinks";
import { languages, languageCodes } from "@/shared/i18n/glossary";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import type { FooterLanguagesProps } from "./types";
import styles from "./Footer.module.scss";

export function FooterLanguages({ lang, classNames }: FooterLanguagesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const languageClasses = useMemo(() => ({ link: s.item, check: s.check }), [s.item, s.check]);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const many = languageCodes.length > 3;
  return (
    <nav className={clsx(s.languages, many && s.wide)} aria-label={t("language")}>
      <h2 className={s.title}>{t("language")}</h2>
      {many && (
        <Button
          classNames={linkStyles}
          className={s.toggle}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
        >
          {languages[lang]} ({languageCodes.length}) <ChevronDown aria-hidden="true" />
        </Button>
      )}
      <div id={id} className={s.links}>
        <LanguageLinks lang={lang} classNames={languageClasses} />
      </div>
    </nav>
  );
}
