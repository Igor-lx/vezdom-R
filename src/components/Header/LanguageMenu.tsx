import { Check, Globe2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { languages, localize, type Language } from "@/shared/config/routes";
import { Dropdown, Link } from "@/shared/ui";
import s from "./Header.module.scss";

const languageStyles = { icon: s.languageIcon };

function LanguageLinks({ lang }: { lang: Language }) {
  const location = useLocation();
  return (
    <>
      {(Object.keys(languages) as Language[]).map((code) => (
        <Link key={code} to={localize(location, code)} lang={code === "me" ? "cnr-Latn" : code}>
          {languages[code]}
          {code === lang && <Check aria-hidden="true" />}
        </Link>
      ))}
    </>
  );
}

export function LanguageMenu({ lang }: { lang: Language }) {
  const { t } = useTranslation();
  return (
    <Dropdown
      icon={<Globe2 />}
      classNames={languageStyles}
      aria-label={t("language") + " " + languages[lang]}
      label={<span>{lang.toUpperCase()}</span>}
    >
      <LanguageLinks lang={lang} />
    </Dropdown>
  );
}
