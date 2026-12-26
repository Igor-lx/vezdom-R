import type { RootLayoutProps, SiteLayoutProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { lazy, memo, useMemo, useRef } from "react";
import { PageNavigation } from "./PageNavigation";
import { PageOutlet } from "./PageOutlet";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageCountry } from "@/components/PageCountry/PageCountry";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { canAccess } from "@/entities/session";
import { AccessDialog } from "@/features/session/AccessDialog";
import type { DialogFrame } from "@/features/session/types";
import { SessionControl } from "@/features/session/SessionControl";
import { accessDestination } from "@/features/session/model";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { defaultLocale, htmlLanguage, parseLocale, siteRoot } from "@/shared/config/locale";
import { SiteLocaleContext, useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { href } from "@/shared/config/routes";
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

// Only the redirect depends on the route. Switching showcases keeps the same session element.
function HeaderSession() {
  const page = usePageContext();
  const locale = useSiteLocale();
  const navigate = useNavigate();
  const destination = page.id === "customer" ? href(page.home, locale) : null;
  const onProfile = page.id === "profile";
  const { access } = page;
  const fallback = access === "public" ? null : href(page.home, locale);
  return useMemo(() => {
    const onSignedOut = destination
      ? () => void navigate(destination, { replace: true })
      : undefined;
    return (
      <SessionControl onSignedOut={onSignedOut}>
        {DemoAccessDialog
          ? (frame) => (
              <DemoAccessDialog
                {...frame}
                onConfirmed={(intent, session) => {
                  if (frame.mode === "switchTelegram") {
                    if (fallback && !canAccess(session, access))
                      void navigate(fallback, { replace: true });
                    return;
                  }
                  const target = accessDestination(intent, session);
                  if (target && !onProfile) void navigate(href(target, locale));
                }}
              />
            )
          : undefined}
      </SessionControl>
    );
  }, [destination, navigate, locale, onProfile, access, fallback]);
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
      {locale && <PublicPageLinks />}
      <div className={s.layout}>
        <div>
          <Header homeLinkRef={homeLinkRef} session={<HeaderSession />} />
          <PageCountry classNames={countryClasses} />
        </div>
        <PageNavigation main={main} />
        <main ref={main} tabIndex={-1} className={s.main}>
          {locale ? <PageOutlet /> : <NotFoundPage />}
        </main>
        <Footer lang={lang} homeLinkRef={homeLinkRef}>
          {__DEV_TOOLS__ && <Link to={siteRoot(current) + "/dev/ui"}>{t("uiLink")}</Link>}
        </Footer>
      </div>
    </SiteLocaleContext>
  );
});
