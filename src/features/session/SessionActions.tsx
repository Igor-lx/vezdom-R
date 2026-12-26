import { memo } from "react";
import clsx from "clsx";
import { ArrowRightLeft, LogOut, RotateCcw, UserRound } from "lucide-react";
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
  const signedIn = props.kind === "signedIn";
  const switchLabel = t("auth.switch", { ns: "terms" });
  const ActionIcon = signedIn ? LogOut : UserRound;
  const name = signedIn && (
    <span className={s.name} title={props.name} dir="auto">
      {props.name}
    </span>
  );
  return (
    <div className={s.root} data-session={props.kind}>
      <Button
        ref={actionRef}
        className={clsx(s.action, action.retry && s.retry)}
        variant="text"
        size="small"
        loading={action.loading}
        icon={action.retry ? <RotateCcw /> : <ActionIcon />}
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
      {signedIn && props.onSwitchAccount ? (
        <Button
          className={s.switchAccount}
          classNames={linkStyles}
          aria-label={switchLabel + " · " + props.name}
          title={switchLabel}
          aria-haspopup="dialog"
          disabled={props.pending}
          onClick={props.onSwitchAccount}
        >
          {name}
          <ArrowRightLeft className={s.switchIcon} aria-hidden="true" />
        </Button>
      ) : (
        name
      )}
    </div>
  );
});
