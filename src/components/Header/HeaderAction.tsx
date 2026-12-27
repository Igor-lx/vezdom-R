import { Mail, Pencil } from "lucide-react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSessionSelection, type Session } from "@/entities/session";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Dialog, Link, Separator, StatusIndicator } from "@/shared/ui";
import { primaryAction } from "./model/navigation";
import type { HeaderActionProps, ManagerContactProps } from "./types";
import styles from "./Header.module.scss";

function ManagerContact({ label, classNames }: ManagerContactProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="text"
        className={s.profileLink}
        icon={<Mail />}
        aria-label={label}
        aria-haspopup="dialog"
        title={label}
        onClick={() => setOpen(true)}
      >
        <span className={s.profileActionLabel}>{label}</span>
      </Button>
      {open && <Dialog open title={label} closeLabel={t("close")} onClose={() => setOpen(false)} />}
    </>
  );
}

export function HeaderAction({ classNames }: HeaderActionProps) {
  const { id } = usePageContext();
  const locale = useSiteLocale();
  const selectAction = useCallback((session: Session) => primaryAction(id, session), [id]);
  const state = useSessionSelection(selectAction, id === "forProviders" || id === "provider");
  const action = state.status === "ready" ? state.value : primaryAction(id);
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  if (!action) return null;
  if (action.kind === "provider.profile.edit" || action.kind === "manager.contact") {
    const label = t(action.kind);
    return (
      <div className={s.profileGroup}>
        <span className={s.profileStatus} role="status">
          <span className={s.profileLabel}>{t("profile.label")}</span>{" "}
          <StatusIndicator tone={action.tone}>{t(action.label)}</StatusIndicator>
        </span>
        <Separator variant="line" />
        {action.kind === "manager.contact" ? (
          <ManagerContact label={label} classNames={classNames} />
        ) : (
          <Link
            className={s.profileLink}
            to={href(action.target, locale)}
            aria-label={label}
            title={label}
          >
            <Pencil aria-hidden="true" />
            <span className={s.profileActionLabel}>{t("edit")}</span>
          </Link>
        )}
      </div>
    );
  }
  // Layout preview. Keep this disabled until the corresponding flow is available.
  return (
    <Button className={s.primary} disabled>
      {t(action.kind)}
    </Button>
  );
}
