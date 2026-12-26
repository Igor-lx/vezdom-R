import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import type { HeaderProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { HeaderNav } from "./HeaderNav";
import { CountryMenu } from "./CountryMenu";
import { HeaderAction } from "./HeaderAction";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ classNames, homeLinkRef, session }: HeaderProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const brandClasses = useRootClass(s.brand);
  return (
    <header className={s.bar}>
      <div className={s.utility}>
        <div className={s.actions}>
          <div className={s.locale}>
            <LanguageMenu lang={locale.lang} />
            <CountryMenu country={locale.country} />
          </div>
          {session}
        </div>
      </div>
      <div className={s.inner}>
        <BrandLink ref={homeLinkRef} background="light" classNames={brandClasses} />
        <HeaderNav classNames={classNames} />
        <HeaderAction classNames={classNames} />
      </div>
    </header>
  );
}
