import { memo } from "react";
import clsx from "clsx";
import { ArrowRightLeft, LogIn, LogOut, RotateCcw, UserRoundPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, Separator } from "@/shared/ui";
import { formatSessionName } from "./formatSessionName";
import { sessionAction } from "./actions";
import type { SessionActionsProps } from "./types";
import styles from "./SessionControl.module.scss";

export const SessionActions = memo(function SessionActions({
  actionRef,
  staticNameRef,
  classNames,
  ...props
}: SessionActionsProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const action = sessionAction(props);
  const label = t(action.label);
  const signedIn = props.kind === "signedIn";
  // Keep the current translation's natural width while logout is pending or retryable.
  const caption = signedIn ? t("logout") : action.loading ? null : label;
  const switchLabel = t("auth.switch", { ns: "terms" });
  const secondary = props.kind === "guest" ? props.onRegister : signedIn && props.onSwitchAccount;
  const ActionIcon = signedIn ? LogOut : LogIn;
  const SecondaryIcon = signedIn ? ArrowRightLeft : UserRoundPlus;
  const visibleName = signedIn ? formatSessionName(props.name) : "";
  const name = signedIn && (
    <span
      ref={secondary ? undefined : staticNameRef}
      className={s.name}
      title={props.name}
      dir="auto"
    >
      {visibleName !== props.name && !secondary ? (
        <>
          <span aria-hidden="true">{visibleName}</span>
          <span className={s.waiting}>{props.name}</span>
        </>
      ) : (
        visibleName
      )}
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
        aria-label={action.loading || action.retry ? label : undefined}
        aria-haspopup={action.opensDialog ? "dialog" : undefined}
        onClick={action.onClick}
      >
        {caption}
      </Button>
      {(secondary || name) && <Separator variant="line" />}
      {secondary ? (
        <Button
          variant="text"
          size="small"
          className={s.secondary}
          icon={<SecondaryIcon className={signedIn ? s.switchIcon : undefined} />}
          aria-label={signedIn ? switchLabel + " · " + props.name : undefined}
          title={signedIn ? switchLabel : undefined}
          aria-haspopup="dialog"
          disabled={signedIn && props.pending}
          onClick={secondary}
        >
          {signedIn ? name : t("auth.register", { ns: "terms" })}
        </Button>
      ) : name ? (
        <span className={s.nameSlot} data-static-name="">
          {name}
        </span>
      ) : null}
    </div>
  );
});
