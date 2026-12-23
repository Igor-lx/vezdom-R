import { errorLabels } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { languageFromUrl } from "@/shared/config/routes";
import s from "./layouts/RootLayout.module.scss";

export function AppError() {
  const lang = languageFromUrl(window.location);
  const { appError, retry } = errorLabels(lang);
  return (
    <main className={s.main} lang={lang === "me" ? "cnr-Latn" : lang}>
      <div role="alert">
        <PageTitle>{appError}</PageTitle>
      </div>
      <Button onClick={() => window.location.reload()}>{retry}</Button>
    </main>
  );
}
