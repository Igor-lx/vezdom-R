import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSessionSelection, type Session } from "@/entities/session";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useStyleMap } from "@/shared/styles";
import { Button } from "@/shared/ui";
import { primaryAction } from "./model/navigation";
import type { HeaderActionProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderAction({ classNames }: HeaderActionProps) {
  const { id } = usePageContext();
  const selectLabel = useCallback(
    (session: Session) => primaryAction(id, session)?.kind ?? null,
    [id],
  );
  const state = useSessionSelection(selectLabel);
  const label = state.status === "ready" ? state.value : primaryAction(id)?.kind;
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  if (!label) return null;
  // Layout preview. Keep this disabled until the corresponding flow is available.
  return (
    <Button className={s.primary} disabled>
      {t(label)}
    </Button>
  );
}
