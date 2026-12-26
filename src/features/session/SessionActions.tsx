import { memo } from "react";
import clsx from "clsx";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import { sessionAction } from "./actions";
import type { SessionActionsProps } from "./types";
import styles from "./SessionControl.module.scss";

export const SessionActions = memo(function SessionActions({
  actionRef,
  classNames,
  ...props
}: SessionActionsProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const action = sessionAction(props);
  const label = t(action.label);
  const iconOnly = action.loading || action.retry;
  return (
    <div className={s.root}>
      <Button
        ref={actionRef}
        className={clsx(s.action, action.retry && s.retry)}
        variant="outline"
        size="small"
        loading={action.loading}
        icon={action.retry && <RotateCcw />}
        title={action.retry ? label : undefined}
        aria-label={iconOnly ? label : undefined}
        aria-haspopup={action.opensDialog ? "dialog" : undefined}
        onClick={action.onClick}
      >
        {iconOnly ? null : label}
      </Button>
      {props.kind === "guest" && (
        <Button
          className={s.register}
          classNames={linkStyles}
          aria-haspopup="dialog"
          onClick={props.onRegister}
        >
          {t("auth.register", { ns: "terms" })}
        </Button>
      )}
      {props.kind === "signedIn" && (
        <span className={s.name} title={props.name} dir="auto">
          {props.name}
        </span>
      )}
    </div>
  );
});
