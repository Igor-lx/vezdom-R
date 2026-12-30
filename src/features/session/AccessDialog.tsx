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
  initialIntent = "customer",
  onClose,
  classNames,
  children,
  loadFailed,
}: AccessDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dialogClasses = useRootClass(clsx(s.dialog, mode === "signIn" && s.signIn));
  const registering = mode === "register";
  const [asProvider, setAsProvider] = useState(initialIntent === "provider");
  const descriptionId = useId();
  const registration = registering
    ? {
        options: (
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
        ),
        hint: (
          <p id={descriptionId} className={s.description} aria-hidden={!asProvider}>
            {t("auth.provider_next")}
          </p>
        ),
      }
    : undefined;
  return (
    <Dialog
      open
      title={t(titles[mode])}
      closeLabel={t("close", { ns: "translation" })}
      classNames={dialogClasses}
      onClose={onClose}
    >
      {children ? (
        children(asProvider ? "provider" : "customer", registration)
      ) : (
        <p role={loadFailed ? "alert" : "status"}>
          {t(loadFailed ? "auth.load_failed" : "auth.unavailable")}
        </p>
      )}
    </Dialog>
  );
}
