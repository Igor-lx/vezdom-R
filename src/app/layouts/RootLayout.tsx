import { memo } from "react";
import { Outlet, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { isLanguage, languageFromUrl, type Language } from "@/shared/config/routes";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Link } from "@/shared/ui";
import s from "./RootLayout.module.scss";

export function RootLayout() {
  const lang = languageFromUrl(useLocation());
  return <SiteLayout lang={lang} />;
}

function PageContent({ lang }: { lang: Language }) {
  const params = useParams();
  if (params.lang !== undefined && !isLanguage(params.lang)) return <NotFoundPage />;
  return <Outlet context={lang} />;
}

// Route context reaches the outlet and URL-dependent controls through this boundary.
const SiteLayout = memo(function SiteLayout({ lang }: { lang: Language }) {
  const { i18n, t } = useTranslation();

  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = lang === "me" ? "cnr-Latn" : lang;
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [lang, i18n]);

  return (
    <div className={s.layout}>
      <Header lang={lang} />
      <main className={s.main}>
        <PageContent lang={lang} />
      </main>
      <Footer lang={lang}>
        {__DEV_TOOLS__ && <Link to={`/${lang}/dev/ui`}>{t("uiLink")}</Link>}
      </Footer>
    </div>
  );
});
