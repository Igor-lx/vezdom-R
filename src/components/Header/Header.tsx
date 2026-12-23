import { brand } from "@/shared/i18n/glossary";
import type { HeaderProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { SessionControl } from "@/features/session/SessionControl";
import { href } from "@/shared/config/routes";
import { Link } from "@/shared/ui";
import { AudienceSwitch } from "./AudienceSwitch";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ lang, classNames }: HeaderProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to={href("forCustomers", lang)} className={s.brand} end>
          <img src="/brand/logo.svg" alt={brand} />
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
