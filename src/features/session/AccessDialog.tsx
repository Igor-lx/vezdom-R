import clsx from "clsx";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Checkbox, Dialog } from "@/shared/ui";
import type { AccessDialogProps } from "./types";
import styles from "./SessionControl.module.scss";

const titles = {
  signIn: "auth.sign_in_title",
  register: "auth.register",
  switchTelegram: "auth.switch",
} as const;

export function AccessDialog({
  mode,
  onClose,
  classNames,
  children,
  loadFailed,
}: AccessDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dialogClasses = useRootClass(clsx(s.dialog, mode === "signIn" && s.signIn));
  const registering = mode === "register";
  const [asProvider, setAsProvider] = useState(false);
  const descriptionId = useId();
  const providerHint = registering && (
    <p id={descriptionId} className={s.description} aria-hidden={!asProvider}>
      {t("auth.provider_next")}
    </p>
  );
  return (
    <Dialog
      open
      title={t(titles[mode])}
      closeLabel={t("close", { ns: "translation" })}
      classNames={dialogClasses}
      onClose={onClose}
    >
      {children ? (
        <>
          {registering && (
            <>
              <p className={s.hint}>{t("auth.existing")}</p>
              <div className={s.option}>
                <Checkbox
                  label={t("auth.register_provider")}
                  checked={asProvider}
                  onChange={(event) => setAsProvider(event.currentTarget.checked)}
                  aria-describedby={asProvider ? descriptionId : undefined}
                />
              </div>
            </>
          )}
          {children(registering && asProvider ? "provider" : "customer", providerHint)}
        </>
      ) : (
        <p role={loadFailed ? "alert" : "status"}>
          {t(loadFailed ? "auth.load_failed" : "auth.unavailable")}
        </p>
      )}
    </Dialog>
  );
}
