import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Dialog } from "@/shared/ui";
import type { AccessDialogProps } from "./types";
import styles from "./SessionControl.module.scss";

export function AccessDialog({ intent, onClose, classNames, children }: AccessDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const registering = intent === "register";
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
          <Suspense fallback={<p role="status">{t("loading", { ns: "translation" })}</p>}>
            {children}
          </Suspense>
        </>
      ) : (
        <p role="status">{t("auth.unavailable")}</p>
      )}
    </Dialog>
  );
}
