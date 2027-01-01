import clsx from "clsx";
import { useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { focusWithoutScroll } from "@/shared/focus";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Dialog } from "@/shared/ui";
import type { AccessDialogProps } from "./types";
import styles from "./SessionControl.module.scss";

const titles = {
  signIn: "auth.sign_in_title",
  register: "auth.register",
  switchTelegram: "auth.switch",
} as const;

export function AccessDialog({
  mode,
  accountMissing,
  onClose,
  classNames,
  children,
  loadFailed,
}: AccessDialogProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const heading = useRef<HTMLSpanElement>(null);
  const title = accountMissing ? "auth.account_missing" : titles[mode];
  const previous = useRef(title);
  useIsomorphicLayoutEffect(() => {
    if (previous.current === title) return;
    previous.current = title;
    const dialog = heading.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    // The verified contact takes focus on the completion step.
    if (!accountMissing) focusWithoutScroll(heading.current);
  }, [title, accountMissing]);
  const dialogClasses = useRootClass(
    mode === "switchTelegram" && !accountMissing
      ? s.picker
      : clsx(s.dialog, mode === "signIn" && !accountMissing && s.signIn),
  );
  return (
    <Dialog
      open
      title={
        <span tabIndex={-1} ref={heading} className={s.heading}>
          {t(title)}
        </span>
      }
      closeLabel={t("close", { ns: "translation" })}
      classNames={dialogClasses}
      onClose={onClose}
    >
      {children ?? (
        <p role={loadFailed ? "alert" : "status"}>
          {t(loadFailed ? "auth.load_failed" : "auth.unavailable")}
        </p>
      )}
    </Dialog>
  );
}
