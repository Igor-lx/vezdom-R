import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { href, type Language } from "@/shared/config/routes";
import { Button, Dropdown, Link } from "@/shared/ui";
import { useLogout, useSession } from "./useSession";
import s from "./SessionControl.module.scss";

export function SessionControl({ lang }: { lang: Language }) {
  const { t } = useTranslation();
  const { data, error, refetch, isLoading } = useSession(lang);
  const logout = useLogout();
  if (error)
    return (
      <Button size="small" onClick={() => void refetch()}>
        {t("retry")}
      </Button>
    );
  if (isLoading) return <Button size="small" loading disabled aria-label={t("loading")} />;
  if (!data?.display_name) return <Link to={href("signin", lang)}>{t("signin")}</Link>;
  const labels = {
    client: "customer",
    provider: "provider",
    company: "company",
    admin: "office",
  } as const;
  return (
    <Dropdown label={<span className={s.name}>{data.display_name}</span>}>
      {data.roles
        .filter((key) => key !== "client" || data.authenticated)
        .map((key) => (
          <Link key={key} to={data.destinations[key]!}>
            {t(labels[key])}
          </Link>
        ))}
      <button type="button" disabled={logout.isPending} onClick={() => logout.mutate()}>
        <LogOut />
        {t(logout.isError ? "retry" : "logout")}
      </button>
    </Dropdown>
  );
}
