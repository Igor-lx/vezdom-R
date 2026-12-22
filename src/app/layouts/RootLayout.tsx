import type { ComponentType } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { isLanguage, languages, type Language } from "@/shared/config/routes";
import { Header } from "@/components/Header/Header";
import s from "./RootLayout.module.scss";

export type HeaderTool = ComponentType<{ lang: Language }>;
export function RootLayout({ SessionControl }: { SessionControl?: HeaderTool }) {
  const { pathname, search } = useLocation();
  const requested = pathname.startsWith("/_office")
    ? new URLSearchParams(search).get("lang")
    : pathname.split("/")[1];
  const lang = isLanguage(requested) ? requested : "ru";
  const { i18n } = useTranslation();
  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = lang === "me" ? "cnr-Latn" : lang;
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [i18n, lang]);
  return (
    <>
      <Header lang={lang}>{SessionControl && <SessionControl lang={lang} />}</Header>
      <main className={s.main}>
        <Outlet context={lang} />
      </main>
      <footer className={s.footer}>
        <span>VEZDOM</span>
        <span>{languages[lang]}</span>
      </footer>
    </>
  );
}
