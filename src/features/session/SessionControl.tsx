import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { SessionControlProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { Button, Dropdown, Link, linkStyles } from "@/shared/ui";
import { useSession, selectLogoutScope, selectCabinets } from "@/entities/session";
import { useLogout } from "./useLogout";
import styles from "./SessionControl.module.scss";

export function SessionControl({ classNames }: SessionControlProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const state = useSession();
  const logout = useLogout();
  if (state.status === "error")
    return (
      <Button className={s.root} size="small" onClick={state.retry}>
        {t("retry")}
      </Button>
    );
  if (state.status === "loading")
    return <Button className={s.root} size="small" loading disabled aria-label={t("loading")} />;
  const { session } = state;
  const scope = selectLogoutScope(session);
  if (!scope)
    return (
      <Link className={s.root} to={href("signin", locale)}>
        {t("signin")}
      </Link>
    );

  return (
    <Dropdown
      classNames={s}
      label={<span className={s.name}>{session.displayName || t("account")}</span>}
    >
      {selectCabinets(session).map((id) => (
        <Link className={s.link} key={id} to={href(id, locale)}>
          {t(id)}
        </Link>
      ))}
      <Button
        className={s.logout}
        classNames={linkStyles}
        icon={<LogOut />}
        disabled={logout.isPending}
        onClick={() => logout.mutate(scope)}
      >
        {t(logout.isError ? "retry" : "logout")}
      </Button>
    </Dropdown>
  );
}
