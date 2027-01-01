import { Pencil } from "lucide-react";
import { useCallback, useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { SupportContact } from "@/components/SupportContact/SupportContact";
import { useSessionSelection, type Session } from "@/entities/session";
import { GuestAccessContext } from "@/features/session/accessContext";
import { BecomeProviderButton } from "@/features/session/BecomeProviderButton";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Link, Separator, buttonStyles } from "@/shared/ui";
import { isProviderCabinet, primaryAction } from "./model/navigation";
import { ProfileStatus } from "./ProfileStatus";
import type { HeaderActionProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderAction({ classNames }: HeaderActionProps) {
  const { id, service } = usePageContext();
  const locale = useSiteLocale();
  const selectAction = useCallback(
    (session: Session) => primaryAction(id, session, service),
    [id, service],
  );
  const state = useSessionSelection(
    selectAction,
    isProviderCabinet(id) || id === "forProviders" || id === "forCustomers",
  );
  const guest = useContext(GuestAccessContext);
  const action = state.status === "ready" ? state.value : primaryAction(id, undefined, service);
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const supportClasses = useMemo(
    () => ({ support: s.profileLink, supportLabel: s.profileActionLabel }),
    [s.profileLink, s.profileActionLabel],
  );
  if (!action) return null;
  if (action.kind === "provider.become") return <BecomeProviderButton className={s.primary} />;
  if (action.kind === "provider.profile.edit" || action.kind === "support.contact") {
    return (
      <div className={s.profileGroup}>
        <ProfileStatus action={action} classNames={classNames} />
        <Separator variant="line" />
        {action.kind === "support.contact" ? (
          <SupportContact variant="text" classNames={supportClasses} />
        ) : (
          <Link
            className={s.profileLink}
            to={href(action.target, locale)}
            aria-label={t(action.kind)}
            title={t(action.kind)}
          >
            <Pencil aria-hidden="true" />
            <span className={s.profileActionLabel}>{t("edit")}</span>
          </Link>
        )}
      </div>
    );
  }
  if ("requiresLogin" in action) {
    return (
      guest && (
        <Button
          data-action="request"
          className={s.primary}
          aria-haspopup="dialog"
          onClick={guest.onRequest}
        >
          {t(action.kind)}
        </Button>
      )
    );
  }
  if ("target" in action) {
    return (
      <Link
        data-action="request"
        to={href(action.target, locale)}
        className={s.primary}
        classNames={buttonStyles.primary}
      >
        {t(action.kind)}
      </Link>
    );
  }
  // Keep the remaining previews disabled until their flows are available.
  return (
    <Button className={s.primary} disabled>
      {t(action.kind)}
    </Button>
  );
}
