import type { RootLayoutProps, SiteLayoutProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { memo, useMemo, useRef } from "react";
import { PageOutlet } from "./PageOutlet";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageCountry } from "@/components/PageCountry/PageCountry";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { defaultLocale, htmlLanguage, parseLocale, siteRoot } from "@/shared/config/locale";
import { SiteLocaleContext } from "@/shared/navigation/useSiteLocale";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Link } from "@/shared/ui";
import { PublicPageLinks } from "./PublicPageLinks";
import styles from "./RootLayout.module.scss";

export function RootLayout({ classNames }: RootLayoutProps) {
  const { country, lang } = useParams();
  const locale = useMemo(() => parseLocale(country, lang), [country, lang]);
  return <SiteLayout classNames={classNames} locale={locale} />;
}

// The provider value only changes when the country or language changes.
const SiteLayout = memo(function SiteLayout({ locale, classNames }: SiteLayoutProps) {
  const current = locale ?? defaultLocale;
  const homeLinkRef = useRef<HTMLAnchorElement>(null);
  const { lang } = current;
  const s = useStyleMap(styles, classNames);
  const { i18n, t } = useTranslation();

  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = htmlLanguage(lang);
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [lang, i18n]);

  return (
    <SiteLocaleContext value={locale}>
      {locale && <PublicPageLinks />}
      <div className={s.layout}>
        <div>
          <Header homeLinkRef={homeLinkRef} />
          <PageCountry classNames={{ root: s.country }} />
        </div>
        <main className={s.main}>{locale ? <PageOutlet /> : <NotFoundPage />}</main>
        <Footer lang={lang} homeLinkRef={homeLinkRef}>
          {__DEV_TOOLS__ && <Link to={siteRoot(current) + "/dev/ui"}>{t("uiLink")}</Link>}
        </Footer>
      </div>
    </SiteLocaleContext>
  );
});
