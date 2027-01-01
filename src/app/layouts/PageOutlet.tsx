import { useContext, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation, useMatches, useNavigationType } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePageAccess } from "@/entities/session";
import { RequestDraftScope } from "@/features/request/RequestForm";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { resolvePageContext } from "@/shared/navigation/pageContext";
import type { VisiblePage } from "@/shared/navigation/types";
import { href } from "@/shared/config/routes";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { SiteLocaleContext, useSiteLocale } from "@/shared/navigation/useSiteLocale";
import {
  missingPage,
  usePageContext,
  VisiblePageContext,
} from "@/shared/navigation/usePageContext";
import { Button } from "@/shared/ui";
import { rememberOpened, wasOpened } from "../router/privateEntry";
import type { DeniedEntryProps, PageBoundaryProps } from "./types";

// Until authorized, expose no route-specific metadata to the shell or the page.
export function PageBoundary({ children }: PageBoundaryProps) {
  const matches = useMatches();
  const locale = useContext(SiteLocaleContext);
  // The router also replaces matches on a fragment change. Only publish page facts.
  const { id, kind, section, home, service, access } = resolvePageContext(locale ? matches : []);
  const permission = usePageAccess(access);
  const visible = useMemo<VisiblePage>(() => {
    if (permission.status !== "ready") return { ...missingPage, ...permission };
    if (!permission.value) return missingPage;
    return { id, kind, section, home, service, access, status: "ready" };
  }, [id, kind, section, home, service, access, permission]);
  return <VisiblePageContext value={visible}>{children}</VisiblePageContext>;
}

// Read the marker once for this denied entry, including on Back, Forward and
// reload. A fresh URL has no such marker and uses the ordinary 404 page.
function DeniedEntry({ fromPrivatePage }: DeniedEntryProps) {
  const { key } = useLocation();
  const [returning] = useState(() => wasOpened(key));
  const matches = useMatches();
  const locale = useSiteLocale();
  if (!returning && !fromPrivatePage) return <NotFoundPage />;
  const { home } = resolvePageContext(matches);
  return <Navigate to={href(home, locale)} replace />;
}

export function PageOutlet() {
  const page = usePageContext();
  const { key } = useLocation();
  const { t } = useTranslation();
  const action = useNavigationType();
  const admitted = page.status === "ready" && page.access !== "public";
  // Changing locale can start a new entry before logout finishes. Keep the
  // origin through loading, but never inherit it on a history traversal.
  const [fromPrivatePage, setFromPrivatePage] = useState(admitted);
  const inside = page.status === "ready" ? admitted : action !== "POP" && fromPrivatePage;
  if (inside !== fromPrivatePage) setFromPrivatePage(inside);

  useIsomorphicLayoutEffect(() => {
    if (admitted) rememberOpened(key);
  }, [admitted, key]);

  switch (page.status) {
    case "ready":
      if (page.id === "forCustomers" || page.id === "accountRequest")
        return (
          <RequestDraftScope>
            <Outlet />
          </RequestDraftScope>
        );
      return <Outlet />;
    case "missing":
      return <DeniedEntry key={key} fromPrivatePage={inside} />;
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
