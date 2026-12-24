import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Checkbox, Dialog } from "@/shared/ui";
import type { AccessDialogProps } from "./types";
import styles from "./SessionControl.module.scss";

export function AccessDialog({ mode, onClose, classNames, children }: AccessDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const registering = mode === "register";
  const [asProvider, setAsProvider] = useState(false);
  const descriptionId = useId();
  return (
    <Dialog
      open
      title={t(registering ? "auth.register" : "auth.sign_in_title")}
      closeLabel={t("close", { ns: "translation" })}
      classNames={{ root: s.dialog }}
      onClose={onClose}
    >
      {children ? (
        <>
          <p className={s.hint}>{t(registering ? "auth.existing" : "auth.first_time")}</p>
          {registering && (
            <div className={s.option}>
              <Checkbox
                label={t("auth.register_provider")}
                checked={asProvider}
                onChange={(event) => setAsProvider(event.currentTarget.checked)}
                aria-describedby={asProvider ? descriptionId : undefined}
              />
              {asProvider && (
                <p id={descriptionId} className={s.description}>
                  {t("auth.provider_next")}
                </p>
              )}
            </div>
          )}
          {children(registering && asProvider ? "provider" : "customer")}
        </>
      ) : (
        <p role="status">{t("auth.unavailable")}</p>
      )}
    </Dialog>
  );
}
