import { Check } from "lucide-react";
import { useLocaleLocation } from "./useLocaleLocation";
import { htmlLanguage, localize } from "@/shared/config/locale";
import { languages, languageCodes } from "@/shared/i18n/glossary";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { LanguageLinksProps } from "./types";
import styles from "./LanguageLinks.module.scss";

export function LanguageLinks({ lang, classNames }: LanguageLinksProps) {
  const location = useLocaleLocation();
  const s = useStyleMap(styles, classNames);
  return languageCodes.map((code) => (
    <Link
      key={code}
      className={s.link}
      end
      preventScrollReset
      to={localize(location, { lang: code })}
      lang={htmlLanguage(code)}
    >
      {languages[code]}
      {code === lang && <Check className={s.check} aria-hidden="true" />}
    </Link>
  ));
}
