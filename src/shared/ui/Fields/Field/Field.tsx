import { useId } from "react";
import { useStyleMap } from "@/shared/styles";
import type { FrameProps } from "./types";
import styles from "./Field.module.scss";

export function Field({
  id,
  label,
  error,
  hint,
  reserveMessage,
  classNames,
  children,
  invalid,
  describedBy,
}: FrameProps) {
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
        {
          id: controlId,
          "aria-invalid": Boolean(error) || (invalid ?? false),
          "aria-describedby": description,
        },
        classes,
      )}
      {reserveMessage && !message && (
        <small className={classes.hint} aria-hidden="true">
          {"\u00a0"}
        </small>
      )}
      {Boolean(message) && (
        <small
          id={noteId}
          data-selection="ui"
          className={error ? classes.error : classes.hint}
          role={error ? "alert" : undefined}
        >
          {message}
        </small>
      )}
    </div>
  );
}
