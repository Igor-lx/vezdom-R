import { languages, type Language } from "@/shared/config/routes";
import s from "./Footer.module.scss";

export function Footer({ lang }: { lang: Language }) {
  return (
    <footer className={s.footer}>
      <span>VEZDOM</span>
      <span>{languages[lang]}</span>
    </footer>
  );
}
