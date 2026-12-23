import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { canAccess, useSession } from "@/entities/session";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { Button } from "@/shared/ui";
import type { ProtectedPageProps } from "./types";

export function PageOutlet() {
  const { id, access } = usePageContext();
  if (access === "public") return <Outlet />;
  if (!id || id === "service") return null;
  return <ProtectedPage id={id} access={access} />;
}

// Public pages never wait for the account request or subscribe to its changes.
function ProtectedPage({ id, access }: ProtectedPageProps) {
  const state = useSession();
  const { t } = useTranslation();
  if (state.status === "ready" && canAccess(state.session, access)) return <Outlet />;
  return (
    <>
      <PageTitle>{t(id)}</PageTitle>
      {state.status === "error" ? (
        <div role="alert">
          {t("error")} <Button onClick={state.retry}>{t("retry")}</Button>
        </div>
      ) : (
        <p role="status">{t(state.status === "loading" ? "loading" : "accessDenied")}</p>
      )}
    </>
  );
}
