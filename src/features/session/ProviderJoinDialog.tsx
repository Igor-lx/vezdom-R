import { UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Dialog, linkStyles } from "@/shared/ui";
import type { ProviderJoinDialogProps } from "./types";
import { useBecomeProvider } from "./useBecomeProvider";
import styles from "./ProviderJoinDialog.module.scss";

export function ProviderJoinDialog({ customer, onClose, classNames }: ProviderJoinDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dialogClasses = useRootClass(s.root);
  const { upgrade, name } = useBecomeProvider(customer, onClose);

  // The two entry buttons show progress and errors after explicit confirmation.
  if (!upgrade) return null;
  return (
    <Dialog
      open
      title={t("provider.become")}
      closeLabel={t("close", { ns: "translation" })}
      onClose={onClose}
      classNames={dialogClasses}
    >
      <div className={s.copy}>
        {name && (
          <p className={s.identity}>
            <UserRound aria-hidden="true" />
            <bdi data-selection="value">{name}</bdi>
          </p>
        )}
        <p>{t("join.confirm.account")}</p>
        <p>{t("join.confirm.next")}</p>
      </div>
      <div className={s.actions}>
        <Button onClick={upgrade}>{t("auth.register_provider")}</Button>
        <Button className={s.cancel} classNames={linkStyles} onClick={onClose}>
          {t("cancel", { ns: "translation" })}
        </Button>
      </div>
    </Dialog>
  );
}
