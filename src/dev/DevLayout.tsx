import { Outlet, useOutletContext } from "react-router-dom";
import { Link } from "@/shared/ui";
import type { Language } from "@/shared/config/routes";
import s from "./DevLayout.module.scss";

export function DevLayout() {
  const lang = useOutletContext<Language>();
  return (
    <section className={s.tools} lang="ru">
      <nav className={s.links} aria-label="Разработка">
        <Link end to={`/${lang}/dev`}>
          Страницы
        </Link>
        <Link to={`/${lang}/dev/ui`}>Компоненты</Link>
        <Link to={`/${lang}/dev/mocks`}>Моки</Link>
      </nav>
      <Outlet context={lang} />
    </section>
  );
}
