import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { brand } from "@/shared/i18n/glossary";
import type { HeaderProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { SessionControl } from "@/features/session/SessionControl";
import { href } from "@/shared/config/routes";
import { Link } from "@/shared/ui";
import { HeaderNav } from "./HeaderNav";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ classNames }: HeaderProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to={href("forCustomers", locale)} className={s.brand} end>
          <img src="/brand/logo.svg" alt={brand} />
        </Link>
        <HeaderNav />
        <div className={s.actions}>
          <LanguageMenu lang={locale.lang} />
          <SessionControl />
        </div>
      </div>
    </header>
  );
}
