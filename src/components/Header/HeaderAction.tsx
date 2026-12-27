import { Pencil } from "lucide-react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSessionSelection, type Session } from "@/entities/session";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Link } from "@/shared/ui";
import { primaryAction } from "./model/navigation";
import type { HeaderActionProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderAction({ classNames }: HeaderActionProps) {
  const { id } = usePageContext();
  const locale = useSiteLocale();
  const selectAction = useCallback((session: Session) => primaryAction(id, session), [id]);
  const state = useSessionSelection(selectAction, id === "forProviders");
  const action = state.status === "ready" ? state.value : primaryAction(id);
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  if (!action) return null;
  if (action.kind === "provider.profile.edit") {
    return (
      <Link className={s.profileLink} to={href(action.target, locale)}>
        <Pencil aria-hidden="true" />
        {t(action.kind)}
      </Link>
    );
  }
  // Layout preview. Keep this disabled until the corresponding flow is available.
  return (
    <Button className={s.primary} disabled>
      {t(action.kind)}
    </Button>
  );
}
