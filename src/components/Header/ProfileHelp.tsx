import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SupportButton, SupportDialog } from "@/components/SupportContact/SupportContact";
import { useStyleMap } from "@/shared/styles";
import { Dialog, StatusIndicator } from "@/shared/ui";
import { profileStatuses } from "./model/navigation";
import type { ProfileHelpProps } from "./types";
import styles from "./ProfileHelp.module.scss";

export function ProfileHelp({ onClose, classNames }: ProfileHelpProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const [showSupport, setShowSupport] = useState(false);
  if (showSupport) return <SupportDialog onClose={onClose} />;
  return (
    <Dialog
      open
      title={t("profile.title")}
      closeLabel={t("close", { ns: "translation" })}
      onClose={onClose}
      classNames={s}
    >
      <dl className={s.list}>
        {profileStatuses.map(({ label, tone }) => (
          <div key={label}>
            <dt>
              <StatusIndicator tone={tone}>{t(label)}</StatusIndicator>
            </dt>
            <dd>{t(`${label}.description`)}</dd>
          </div>
        ))}
      </dl>
      <p className={s.help}>{t("profile.help")}</p>
      <SupportButton classNames={s} onClick={() => setShowSupport(true)} />
    </Dialog>
  );
}
