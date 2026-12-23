import { Outlet, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { isLanguage } from "@/shared/config/routes";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import s from "./RootLayout.module.scss";

export function RootLayout() {
  const { pathname, search } = useLocation();
  const params = useParams();
  const requested = pathname.startsWith("/_office")
    ? new URLSearchParams(search).get("lang")
    : pathname.split("/")[1];
  const lang = isLanguage(requested) ? requested : "ru";
  const { i18n } = useTranslation();

  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = lang === "me" ? "cnr-Latn" : lang;
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [lang, i18n]);

  return (
    <div className={s.layout}>
      <Header lang={lang} />
      <main className={s.main}>
        {params.lang !== undefined && !isLanguage(params.lang) ? (
          <NotFoundPage />
        ) : (
          <Outlet context={lang} />
        )}
      </main>
      <Footer lang={lang} />
    </div>
  );
}
