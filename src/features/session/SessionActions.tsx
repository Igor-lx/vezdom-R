import { memo } from "react";
import clsx from "clsx";
import { ArrowRightLeft, LogOut, RotateCcw, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, Separator } from "@/shared/ui";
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
  const secondary = props.kind === "guest" ? props.onRegister : signedIn && props.onSwitchAccount;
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
      {(secondary || name) && <Separator variant="line" />}
      {secondary ? (
        <Button
          variant="text"
          size="small"
          className={s.secondary}
          aria-label={signedIn ? switchLabel + " · " + props.name : undefined}
          title={signedIn ? switchLabel : undefined}
          aria-haspopup="dialog"
          disabled={signedIn && props.pending}
          onClick={secondary}
        >
          {signedIn ? name : t("auth.register", { ns: "terms" })}
          {signedIn && <ArrowRightLeft className={s.switchIcon} aria-hidden="true" />}
        </Button>
      ) : (
        name
      )}
    </div>
  );
});
