import { useTranslation } from "react-i18next";
import { LogOut, UserRound } from "lucide-react";
import { Button, Dropdown, Link } from "@/shared/ui";
import type { Language } from "@/shared/config/routes";
import { useSession } from "@/features/session/useSession";
import { api } from "@/services/api";
import { useScenario } from "./useScenario";
import s from "./Stand.module.scss";

export function SessionControl({ lang }: { lang: Language }) {
  const { t } = useTranslation();
  const { data, error, refetch } = useSession(lang);
  const { change } = useScenario();
  if (error)
    return (
      <Button size="small" onClick={() => void refetch()}>
        {t("retry")}
      </Button>
    );
  if (!data) return <Button size="small" loading disabled aria-label={t("loading")} />;
  if (!data.display_name)
    return (
      <Button size="small" icon={<UserRound />} onClick={() => change({ profile: "customer" })}>
        {t("signin")}
      </Button>
    );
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
      <button
        type="button"
        onClick={() => void api.logout().then(() => change({ profile: "guest" }))}
      >
        <LogOut />
        {t("logout")}
      </button>
    </Dropdown>
  );
}
