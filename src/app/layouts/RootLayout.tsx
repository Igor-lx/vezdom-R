import type { RootLayoutProps, SiteLayoutProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { lazy, memo, useMemo, useRef } from "react";
import { PageNavigation } from "./PageNavigation";
import { storageKeys } from "@/shared/config/runtime/storage";
import { PageBoundary, PageOutlet } from "./PageOutlet";
import { ScrollRestoration, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageCountry } from "@/components/PageCountry/PageCountry";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { AccessDialog } from "@/features/session/AccessDialog";
import type { DialogFrame } from "@/features/session/types";
import { SessionControl } from "@/features/session/SessionControl";
import { accessDestination } from "@/features/session/model";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { defaultLocale, htmlLanguage, parseLocale, siteRoot } from "@/shared/config/locale";
import { SiteLocaleContext, useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { devPaths, href } from "@/shared/config/routes";
import { SHOW_PAGE_COUNTRY } from "@/shared/config/tuning/layout";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Link } from "@/shared/ui";
import { PublicPageLinks } from "./PublicPageLinks";
import styles from "./RootLayout.module.scss";

function AccessLoadError(frame: DialogFrame) {
  return <AccessDialog {...frame} loadFailed />;
}

const DemoAccessDialog = __DEV_TOOLS__
  ? lazy(() =>
      import("@/dev/DemoAccessForm/DemoAccessForm").catch(() => ({ default: AccessLoadError })),
    )
  : null;

export function RootLayout({ classNames }: RootLayoutProps) {
  const { country, lang } = useParams();
  const locale = useMemo(() => parseLocale(country, lang), [country, lang]);
  return <SiteLayout classNames={classNames} locale={locale} />;
}

// Only registration can request a destination. The outlet handles access loss.
function HeaderSession() {
  const onProfile = usePageContext().id === "profile";
  const locale = useSiteLocale();
  const navigate = useNavigate();
  return useMemo(() => {
    return (
      <SessionControl>
        {DemoAccessDialog
          ? (frame) => (
              <DemoAccessDialog
                {...frame}
                onConfirmed={(intent, session) => {
                  if (frame.mode === "switchTelegram") return;
                  const target = accessDestination(intent, session);
                  if (target && !onProfile) void navigate(href(target, locale));
                }}
              />
            )
          : undefined}
      </SessionControl>
    );
  }, [navigate, locale, onProfile]);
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
        <div className={s.layout}>
          <Header homeLinkRef={homeLinkRef} session={<HeaderSession />} />
          {SHOW_PAGE_COUNTRY && <PageCountry classNames={countryClasses} />}
          <main ref={main} tabIndex={-1} className={s.main}>
            {locale ? <PageOutlet /> : <NotFoundPage />}
          </main>
          <Footer lang={lang} homeLinkRef={homeLinkRef}>
            {__DEV_TOOLS__ && (
              <Link to={`${siteRoot(current)}/${devPaths.root}/${devPaths.ui}`}>{t("uiLink")}</Link>
            )}
          </Footer>
        </div>
        <PageNavigation main={main} />
        <ScrollRestoration storageKey={storageKeys.scrollPositions} />
      </PageBoundary>
    </SiteLocaleContext>
  );
});
