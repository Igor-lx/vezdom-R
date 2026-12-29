import type { RootLayoutProps, SiteLayoutProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { lazy, memo, useMemo, useRef } from "react";
import { PageNavigation } from "./PageNavigation";
import { storageKeys } from "@/shared/config/runtime/storage";
import { PageBoundary, PageOutlet } from "./PageOutlet";
import { ScrollRestoration, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageCountry } from "@/components/PageCountry/PageCountry";
import { Header } from "@/components/Header/Header";
import { alignStaticName } from "@/components/Header/alignStaticName";
import { Footer } from "@/components/Footer/Footer";
import { AccessDialog } from "@/features/session/AccessDialog";
import type { DialogFrame } from "@/features/session/types";
import { SessionButtons, SessionControl } from "@/features/session/SessionControl";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { defaultLocale, htmlLanguage, parseLocale, siteRoot } from "@/shared/config/locale";
import { SiteLocaleContext } from "@/shared/navigation/useSiteLocale";
import { devPaths } from "@/shared/config/routes";
import { SHOW_PAGE_COUNTRY } from "@/shared/config/tuning/layout";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Link } from "@/shared/ui";
import { PublicPageLinks } from "./PublicPageLinks";
import styles from "./RootLayout.module.scss";

function AccessLoadError(frame: DialogFrame) {
  return <AccessDialog {...frame} loadFailed />;
}

const SiteAccessDialog = __DEV_TOOLS__
  ? lazy(() => import("./SiteAccessDialog").catch(() => ({ default: AccessLoadError })))
  : undefined;

export function RootLayout({ classNames }: RootLayoutProps) {
  const { country, lang } = useParams();
  const locale = useMemo(() => parseLocale(country, lang), [country, lang]);
  return <SiteLayout classNames={classNames} locale={locale} />;
}

// The provider value only changes when the country or language changes.
const SiteLayout = memo(function SiteLayout({ locale, classNames }: SiteLayoutProps) {
  const current = locale ?? defaultLocale;
  const main = useRef<HTMLElement>(null);
  const homeLinkRef = useRef<HTMLAnchorElement>(null);
  const { lang } = current;
  const s = useStyleMap(styles, classNames);
  const countryClasses = useRootClass(s.country);
  const { i18n, t } = useTranslation();

  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = htmlLanguage(lang);
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [lang, i18n]);

  return (
    <SiteLocaleContext value={locale}>
      <PageBoundary>
        {locale && <PublicPageLinks />}
        <SessionControl dialog={SiteAccessDialog}>
          <div className={s.layout}>
            <Header
              homeLinkRef={homeLinkRef}
              session={<SessionButtons staticNameRef={alignStaticName} />}
            />
            {SHOW_PAGE_COUNTRY && <PageCountry classNames={countryClasses} />}
            <main ref={main} tabIndex={-1} className={s.main}>
              {locale ? <PageOutlet /> : <NotFoundPage />}
            </main>
            <Footer lang={lang} homeLinkRef={homeLinkRef}>
              {__DEV_TOOLS__ && (
                <Link to={`${siteRoot(current)}/${devPaths.root}/${devPaths.ui}`}>
                  {t("uiLink")}
                </Link>
              )}
            </Footer>
          </div>
        </SessionControl>
        <PageNavigation main={main} />
        <ScrollRestoration storageKey={storageKeys.scrollPositions} />
      </PageBoundary>
    </SiteLocaleContext>
  );
});
