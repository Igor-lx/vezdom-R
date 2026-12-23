import { languages, type Language } from "@/shared/config/routes";
import { Link } from "@/shared/ui";
import s from "./Footer.module.scss";

export function Footer({ lang }: { lang: Language }) {
  return (
    <footer className={s.footer}>
      <span>VEZDOM</span>
      {__DEV_TOOLS__ && (
        <Link to={`/${lang}/dev/ui`} lang="ru">
          UI-компоненты
        </Link>
      )}
      <span>{languages[lang]}</span>
    </footer>
  );
}
