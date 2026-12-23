import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AddRequest } from "./AddRequest";
import { useTranslation } from "react-i18next";
import { Button, Select } from "@/shared/ui";
import { api } from "@/services/api";
import { useSession } from "@/features/session/useSession";
import type { Language } from "@/shared/config/routes";
import { useScenario } from "@/mocks/useScenario";
import s from "./MocksPage.module.scss";

const sources = ["requests", "companies", "bookings", "session"] as const;
type Source = (typeof sources)[number];

function List({ source }: { source: Exclude<Source, "session"> }) {
  const { t } = useTranslation();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["data", source],
    queryFn: async ({ signal }) => {
      switch (source) {
        case "requests":
          return (await api.requests(signal)).requests;
        case "companies":
          return (await api.companies(signal)).companies;
        case "bookings":
          return (await api.bookings(signal)).bookings;
      }
    },
  });
  if (isPending) return <p role="status">{t("loading")}</p>;
  if (error)
    return (
      <div role="alert">
        {t("error")} · {error.message}{" "}
        <Button size="small" variant="text" onClick={() => void refetch()}>
          {t("retry")}
        </Button>
      </div>
    );
  if (!data.length) return <p role="status">{t("noData", { ns: "dev" })}</p>;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
function SessionPreview({ lang }: { lang: Language }) {
  const session = useSession(lang);
  return <pre>{JSON.stringify(session.data, null, 2)}</pre>;
}
export function DataPreview({ lang }: { lang: Language }) {
  const { t } = useTranslation("dev");
  const [source, setSource] = useState<Source>("requests");
  const { scenario } = useScenario();
  return (
    <div className={s.data}>
      <Select
        label={t("source")}
        value={source}
        onChange={(e) => setSource(e.target.value as Source)}
      >
        {sources.map((k) => (
          <option key={k} value={k}>
            {t(`sources.${k}`)}
          </option>
        ))}
      </Select>
      {source === "requests" && (
        <AddRequest
          lang={lang}
          key={scenario.profile}
          disabled={scenario.mode === "empty" || scenario.mode === "many"}
        />
      )}
      {source === "session" ? <SessionPreview lang={lang} /> : <List source={source} />}
    </div>
  );
}
