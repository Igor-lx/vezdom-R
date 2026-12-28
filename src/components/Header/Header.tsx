import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import type { HeaderProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Separator } from "@/shared/ui";
import { CabinetMenu } from "./CabinetMenu";
import { AudienceMenu } from "./AudienceMenu";
import { HeaderNav } from "./HeaderNav";
import { CountryMenu } from "./CountryMenu";
import { HeaderAction } from "./HeaderAction";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ classNames, homeLinkRef, session }: HeaderProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const brandClasses = useRootClass(s.brand);
  const separatorClasses = useRootClass(s.separator);
  return (
    <header className={s.bar}>
      <div className={s.utility}>
        <div className={s.locale}>
          <div className={s.region}>
            <LanguageMenu lang={locale.lang} />
            <Separator variant="line" classNames={separatorClasses} />
            <CountryMenu country={locale.country} />
          </div>
          <div className={s.section}>
            <Separator variant="line" classNames={separatorClasses} />
            <AudienceMenu />
          </div>
        </div>
        <div className={s.actions}>
          <CabinetMenu />
          {session}
        </div>
      </div>
      <div className={s.inner}>
        <BrandLink ref={homeLinkRef} background="light" classNames={brandClasses} />
        <div className={s.pageActions}>
          <HeaderAction classNames={classNames} />
          <HeaderNav classNames={classNames} />
        </div>
      </div>
    </header>
  );
}
