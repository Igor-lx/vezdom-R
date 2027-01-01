import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles, StatusIndicator } from "@/shared/ui";
import { ProfileHelp } from "@/components/ProfileHelp/ProfileHelp";
import type { ProfileStatusProps } from "./types";
import styles from "./Header.module.scss";

export function ProfileStatus({ action, classNames }: ProfileStatusProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const [open, setOpen] = useState(false);
  return (
    <>
      <span role="status" className={s.profileStatus}>
        <span className={s.profileLabel}>{t("profile.label")}</span>{" "}
        <StatusIndicator tone={action.tone}>
          <Button
            classNames={linkStyles}
            className={s.statusTrigger}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            {t(action.label)}
          </Button>
        </StatusIndicator>
      </span>
      {open && <ProfileHelp onClose={() => setOpen(false)} />}
    </>
  );
}
