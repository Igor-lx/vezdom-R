import { useId, type ReactNode } from "react";
import { useStyleMap } from "@/shared/styles";
import type { FieldProps } from "./types";
import styles from "./Fields.module.scss";

type Attributes = { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined };

type FrameProps = FieldProps & {
  id?: string;
  describedBy?: string;
  children: (attributes: Attributes, classes: Record<string, string>) => ReactNode;
};

export function Field({ id, label, error, hint, classNames, children, describedBy }: FrameProps) {
  const uid = useId();
  const controlId = id ?? uid;
  const classes = useStyleMap(styles, classNames);
  const message = error || hint;
  const noteId = message ? controlId + "-note" : undefined;
  const description = [describedBy, noteId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={classes.root}>
      <label className={classes.label} htmlFor={controlId}>
        {label}
      </label>
      {children(
        { id: controlId, "aria-invalid": Boolean(error), "aria-describedby": description },
        classes,
      )}
      {Boolean(message) && (
        <small
          id={noteId}
          className={error ? classes.error : classes.hint}
          role={error ? "alert" : undefined}
        >
          {message}
        </small>
      )}
    </div>
  );
}
