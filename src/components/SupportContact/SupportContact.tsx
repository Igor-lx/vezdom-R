import { Mail } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { office, officeEmailLink } from "@/shared/config/office";
import { useStyleMap } from "@/shared/styles";
import { Button, Dialog, Link } from "@/shared/ui";
import type { SupportButtonProps, SupportContactProps, SupportDialogProps } from "./types";
import styles from "./SupportContact.module.scss";

export function SupportButton({ variant = "primary", onClick, classNames }: SupportButtonProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const label = t("support.contact");
  return (
    <Button
      variant={variant}
      className={s.support}
      data-action="support"
      icon={<Mail />}
      aria-label={label}
      aria-haspopup="dialog"
      title={variant === "text" ? label : undefined}
      onClick={onClick}
    >
      <span className={s.supportLabel}>{label}</span>
    </Button>
  );
}

export function SupportDialog({ onClose, classNames }: SupportDialogProps) {
  const { t } = useTranslation("terms");
  return (
    <Dialog
      open
      title={t("support.contact")}
      closeLabel={t("close", { ns: "translation" })}
      onClose={onClose}
      classNames={classNames}
    >
      <Link to={officeEmailLink}>{office.email}</Link>
    </Dialog>
  );
}

export function SupportContact(props: SupportContactProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SupportButton {...props} onClick={() => setOpen(true)} />
      {open && <SupportDialog onClose={() => setOpen(false)} />}
    </>
  );
}
