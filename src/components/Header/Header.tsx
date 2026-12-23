import { Check, Globe2 } from "lucide-react";
import { SessionControl } from "@/features/session/SessionControl";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { languages, localize, href, type Language } from "@/shared/config/routes";
import { Link, Dropdown } from "@/shared/ui";
import s from "./Header.module.scss";
const languageStyles = { icon: s.languageIcon };

export function Header({ lang }: { lang: Language }) {
  const location = useLocation();
  const { t } = useTranslation();
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to={href("home", lang)} className={s.brand}>
          <img src="/brand/logo.svg" alt="VEZDOM" />
        </Link>

        <div className={s.actions}>
          <Dropdown
            icon={<Globe2 />}
            classNames={languageStyles}
            aria-label={t("language") + " " + languages[lang]}
            label={<span>{lang.toUpperCase()}</span>}
          >
            {(Object.keys(languages) as Language[]).map((code) => (
              <Link
                key={code}
                to={localize(location, code)}
                lang={code === "me" ? "cnr-Latn" : code}
              >
                {languages[code]}
                {code === lang && <Check aria-hidden="true" />}
              </Link>
            ))}
          </Dropdown>
          <SessionControl lang={lang} />
        </div>
      </div>
    </header>
  );
}
