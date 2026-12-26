import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import type { HeaderProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { HeaderNav } from "./HeaderNav";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ classNames, homeLinkRef, session }: HeaderProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const brandClasses = useRootClass(s.brand);
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <BrandLink ref={homeLinkRef} background="light" classNames={brandClasses} />
        <HeaderNav classNames={classNames} />
        <div className={s.actions}>
          <LanguageMenu lang={locale.lang} />
          {session}
        </div>
      </div>
    </header>
  );
}
