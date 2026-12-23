import { useId, type ReactNode } from "react";
import { X } from "lucide-react";
import { useStyleMap, type ClassNames } from "@/shared/styles";
import { Button } from "../Button";
import { useModalDialog } from "./useModalDialog";
import styles from "./Dialog.module.scss";

export type DialogProps = {
  title: ReactNode;
  closeLabel: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
  classNames?: ClassNames<"root" | "content" | "header" | "title" | "close" | "icon">;
};

export function Dialog({ title, closeLabel, children, open, onClose, classNames }: DialogProps) {
  const ref = useModalDialog(open);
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
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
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
            icon={<X className={classes.icon} />}
            onClick={onClose}
          />
        </div>
        {children}
      </div>
    </dialog>
  );
}
