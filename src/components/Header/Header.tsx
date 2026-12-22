import { Check, Globe2 } from "lucide-react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { languages, localize, href, type Language } from "@/shared/config/routes";
import { Link, Dropdown } from "@/shared/ui";
import s from "./Header.module.scss";
export function Header({ lang, children }: { lang: Language; children?: ReactNode }) {
  const location = useLocation();
  const { t } = useTranslation();
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to={href("home", lang)} className={s.brand}>
          <img src="/brand/logo.svg" alt="VEZDOM" />
        </Link>
        {__STAND__ && <span className={s.strap}>Стенд</span>}
        <div className={s.actions}>
          <Dropdown
            icon={<Globe2 />}
            label={
              <span aria-label={t("language") + " " + languages[lang]}>{lang.toUpperCase()}</span>
            }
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
          {children}
        </div>
      </div>
    </header>
  );
}
