import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import type { HeaderProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { SessionControl } from "@/features/session/SessionControl";
import { HeaderNav } from "./HeaderNav";
import { LanguageMenu } from "./LanguageMenu";
import styles from "./Header.module.scss";

export function Header({ classNames, homeLinkRef }: HeaderProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <BrandLink ref={homeLinkRef} background="light" classNames={{ root: s.brand }} />
        <HeaderNav />
        <div className={s.actions}>
          <LanguageMenu lang={locale.lang} />
          <SessionControl />
        </div>
      </div>
    </header>
  );
}
