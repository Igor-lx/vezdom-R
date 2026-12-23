import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useSession, type Cabinet } from "@/entities/session";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Dropdown, Link, buttonStyles } from "@/shared/ui";
import { LogoutButton } from "./LogoutButton";
import { selectAccountControl } from "./selectAccountControl";
import type { SessionControlProps } from "./types";
import styles from "./SessionControl.module.scss";

export function SessionControl({ classNames }: SessionControlProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const state = useSession();
  if (state.status === "error")
    return (
      <Button className={s.root} size="small" onClick={state.retry}>
        {t("retry")}
      </Button>
    );
  if (state.status === "loading")
    return <Button className={s.root} size="small" loading disabled aria-label={t("loading")} />;

  const { session } = state;
  const control = selectAccountControl(session);
  if (control.kind === "guest")
    return (
      <div className={s.root}>
        <Link className={s.link} to={href("signin", locale)}>
          {t("signin")}
        </Link>
        {control.showHistory && (
          <Link className={s.history} to={href("customer", locale)}>
            {t("customer")}
          </Link>
        )}
      </div>
    );

  const label = (id: Cabinet) =>
    id === "customer" ? t("account.customer", { ns: "terms" }) : t(id);
  const logout = <LogoutButton scope={control.scope} classNames={classNames} />;
  if (control.kind === "direct") {
    const title = label(control.target);
    return (
      <div className={s.root}>
        <Link
          classNames={buttonStyles.outline}
          className={clsx(s.link, buttonStyles.outline.small)}
          to={href(control.target, locale)}
          end
          aria-label={session.displayName ? session.displayName + " · " + title : title}
          title={title}
        >
          <span className={s.name}>{session.displayName || title}</span>
        </Link>
        {logout}
      </div>
    );
  }
  return (
    <Dropdown
      classNames={s}
      label={<span className={s.name}>{session.displayName || t("account")}</span>}
    >
      {control.targets.map((id) => (
        <Link className={s.link} key={id} to={href(id, locale)} end>
          {label(id)}
        </Link>
      ))}
      {logout}
    </Dropdown>
  );
}
