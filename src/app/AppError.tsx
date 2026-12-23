import { errorLabels } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { defaultLocale, localeFromUrl } from "@/shared/config/locale";
import type { AppErrorProps } from "./layouts/types";
import { useStyleMap } from "@/shared/styles";
import styles from "./layouts/RootLayout.module.scss";

export function AppError({ classNames }: AppErrorProps) {
  const s = useStyleMap(styles, classNames);
  const lang = (localeFromUrl(window.location.pathname) ?? defaultLocale).lang;
  const { appError, retry } = errorLabels(lang);
  return (
    <main className={s.main} lang={lang === "me" ? "cnr-Latn" : lang}>
      <div role="alert">
        <PageTitle showBreadcrumbs={false}>{appError}</PageTitle>
      </div>
      <Button onClick={() => window.location.reload()}>{retry}</Button>
    </main>
  );
}
