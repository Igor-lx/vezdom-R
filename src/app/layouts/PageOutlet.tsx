import { useContext, useMemo } from "react";
import { Outlet, useMatches } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePageAccess } from "@/entities/session";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { resolvePageContext } from "@/shared/navigation/pageContext";
import { SiteLocaleContext } from "@/shared/navigation/useSiteLocale";
import {
  missingPage,
  usePageContext,
  VisiblePageContext,
} from "@/shared/navigation/usePageContext";
import { Button } from "@/shared/ui";
import type { PageBoundaryProps } from "./types";

// Until authorized, expose no route-specific metadata to the shell or the page.
export function PageBoundary({ children }: PageBoundaryProps) {
  const matches = useMatches();
  const locale = useContext(SiteLocaleContext);
  const page = useMemo(
    () => ({
      ...resolvePageContext(locale ? matches : []),
      status: "ready" as const,
    }),
    [locale, matches],
  );
  const access = usePageAccess(page.access);
  const visible =
    access.status === "ready" && access.value
      ? page
      : access.status === "ready"
        ? missingPage
        : { ...missingPage, ...access };
  return <VisiblePageContext value={visible}>{children}</VisiblePageContext>;
}

export function PageOutlet() {
  const page = usePageContext();
  const { t } = useTranslation();
  switch (page.status) {
    case "ready":
      return <Outlet />;
    case "missing":
      return <NotFoundPage />;
    case "loading":
      return <p role="status">{t("loading")}</p>;
    case "error":
      return (
        <div role="alert">
          {t("error")} <Button onClick={page.retry}>{t("retry")}</Button>
        </div>
      );
  }
}
