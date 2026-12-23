import type { SessionControlProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { Button, Dropdown, Link, linkStyles } from "@/shared/ui";
import { useLogout, useSession } from "./useSession";
import styles from "./SessionControl.module.scss";

export function SessionControl({ lang, classNames }: SessionControlProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const { data, error, refetch, isLoading } = useSession(lang);
  const logout = useLogout();
  if (error)
    return (
      <Button className={s.root} size="small" onClick={() => void refetch()}>
        {t("retry")}
      </Button>
    );
  if (isLoading)
    return <Button className={s.root} size="small" loading disabled aria-label={t("loading")} />;
  if (!data?.display_name)
    return (
      <Link className={s.root} to={href("signin", lang)}>
        {t("signin")}
      </Link>
    );
  const labels = {
    client: "customer",
    provider: "provider",
    company: "company",
    admin: "office",
  } as const;
  return (
    <Dropdown classNames={s} label={<span className={s.name}>{data.display_name}</span>}>
      {data.roles
        .filter((key) => key !== "client" || data.authenticated)
        .map((key) => (
          <Link className={s.link} key={key} to={data.destinations[key]!}>
            {t(labels[key])}
          </Link>
        ))}
      <Button
        className={s.logout}
        classNames={linkStyles}
        icon={<LogOut />}
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        {t(logout.isError ? "retry" : "logout")}
      </Button>
    </Dropdown>
  );
}
