import type { ReactNode } from "react";
import { languages, type Language } from "@/shared/config/routes";
import s from "./Footer.module.scss";

export function Footer({ lang, children }: { lang: Language; children?: ReactNode }) {
  return (
    <footer className={s.footer}>
      <span>VEZDOM</span>
      {children}
      <span>{languages[lang]}</span>
    </footer>
  );
}
