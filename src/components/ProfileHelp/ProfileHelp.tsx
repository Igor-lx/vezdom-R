import { useTranslation } from "react-i18next";
import { SupportContact } from "@/components/SupportContact/SupportContact";
import { useStyleMap } from "@/shared/styles";
import { Dialog, StatusIndicator } from "@/shared/ui";
import { profileStatuses } from "./model";
import type { ProfileHelpProps } from "./types";
import styles from "./ProfileHelp.module.scss";

export function ProfileHelp({ onClose, classNames, suspendedOnly = false }: ProfileHelpProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <Dialog
      open
      title={t(suspendedOnly ? "profile.suspended.title" : "profile.title")}
      closeLabel={t("close", { ns: "translation" })}
      onClose={onClose}
      classNames={s}
    >
      {suspendedOnly ? (
        <p className={s.description}>{t("profile.suspended.description")}</p>
      ) : (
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
      )}
      <p className={s.help}>{t(suspendedOnly ? "profile.suspended.help" : "profile.help")}</p>
      <SupportContact classNames={s} />
    </Dialog>
  );
}
