import { SessionControl } from "@/features/session/SessionControl";
import { href, type Language } from "@/shared/config/routes";
import { Link } from "@/shared/ui";
import { AudienceSwitch } from "./AudienceSwitch";
import { LanguageMenu } from "./LanguageMenu";
import s from "./Header.module.scss";

export function Header({ lang }: { lang: Language }) {
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to={href("forCustomers", lang)} className={s.brand} end>
          <img src="/brand/logo.svg" alt="VEZDOM" />
        </Link>
        <div className={s.actions}>
          <LanguageMenu lang={lang} />
          <SessionControl lang={lang} />
        </div>
        <AudienceSwitch lang={lang} />
      </div>
    </header>
  );
}
