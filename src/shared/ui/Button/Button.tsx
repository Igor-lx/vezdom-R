import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import { pressClass, useActionStyles } from "../actionStyles/useActionStyles";
import { buttonStyles } from "./styles";
import styles from "./Button.module.scss";
import type { ButtonProps } from "./types";

export function Button({
  type = "button",
  variant = "primary",
  size = "normal",
  loading = false,
  disabled,
  onClick,
  icon,
  classNames,
  className,
  children,
  ...rest
}: ButtonProps) {
  const preset = buttonStyles[variant];
  const classes = useActionStyles(preset, classNames);
  return (
    <button
      {...rest}
      type={type}
      onClick={onClick}
      className={clsx(
        classes.appearance,
        pressClass(classes, preset),
        classes.root,
        classes[variant],
        size === "small" && classes.small,
        (disabled || loading) && classes.disabled,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || rest["aria-busy"]}
    >
      {(loading || icon) && (
        <span className={clsx(styles.icon, classes.icon)} aria-hidden="true">
          {loading ? <LoaderCircle className={clsx(styles.spinner, classes.spinner)} /> : icon}
        </span>
      )}
      {children != null && <span className={clsx(styles.label, classes.label)}>{children}</span>}
    </button>
  );
}
