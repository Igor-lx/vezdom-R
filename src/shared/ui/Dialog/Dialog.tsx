import type { DialogProps } from "./types";
import { useId } from "react";
import { X } from "lucide-react";
import { useStyleMap } from "@/shared/styles";
import { Button } from "../Button";
import { useDialogBackdrop } from "./useDialogBackdrop";
import { useModalDialog } from "./useModalDialog";
import styles from "./Dialog.module.scss";

export function Dialog({
  title,
  closeLabel,
  closeClassNames,
  children,
  open,
  onClose,
  classNames,
}: DialogProps) {
  const ref = useModalDialog(open);
  const backdrop = useDialogBackdrop(open, onClose);
  const id = useId();
  const classes = useStyleMap(styles, classNames);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={classes.root}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdrop}
    >
      <div className={classes.content}>
        <div className={classes.header}>
          <h2 id={id} className={classes.title}>
            {title}
          </h2>
          <Button
            variant="text"
            size="small"
            aria-label={closeLabel}
            className={classes.close}
            classNames={closeClassNames}
            icon={<X className={classes.icon} />}
            onClick={onClose}
          />
        </div>
        {children}
      </div>
    </dialog>
  );
}
