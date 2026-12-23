import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Input, Select } from "@/shared/ui";
import { api } from "@/services/api";
import { useSession } from "@/features/session/useSession";
import type { Language } from "@/shared/config/routes";
import { useScenario } from "@/mocks/useScenario";
import s from "./MocksPage.module.scss";

const sources = {
  requests: "Заявки",
  companies: "Прокатчики",
  bookings: "Бронирования",
  session: "Сессия",
};
type Source = keyof typeof sources;

function AddRequest({ lang }: { lang: Language }) {
  const { scenario } = useScenario();
  const client = useQueryClient();
  const { register, handleSubmit, reset } = useForm<{ message: string }>();
  const mutation = useMutation({
    mutationFn: (message: string) =>
      api.createRequest({
        message,
        language: lang,
        category: "home",
        city: "Budva",
        request_key: crypto.randomUUID(),
      }),
    onSuccess: () => {
      reset();
      void client.invalidateQueries({ queryKey: ["data", "requests"] });
    },
  });
  return (
    <form
      className={s.form}
      onSubmit={handleSubmit(({ message }) => mutation.mutate(message.trim()))}
    >
      <Input
        label="Тестовая заявка"
        placeholder="Например, собрать шкаф"
        {...register("message")}
        required
        pattern=".*\S.*"
        disabled={mutation.isPending}
      />
      <Button
        type="submit"
        loading={mutation.isPending}
        disabled={scenario.mode === "empty" || scenario.mode === "many"}
      >
        Добавить
      </Button>
      {mutation.isError && <span role="alert">Не удалось создать заявку</span>}
    </form>
  );
}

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
  if (!data.length) return <p role="status">Нет данных</p>;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
export function DataPreview({ lang }: { lang: Language }) {
  const [source, setSource] = useState<Source>("requests");
  const session = useSession(lang);
  const { scenario } = useScenario();
  return (
    <div className={s.data}>
      <Select label="Источник" value={source} onChange={(e) => setSource(e.target.value as Source)}>
        {Object.entries(sources).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Select>
      {source === "requests" && <AddRequest lang={lang} key={scenario.profile} />}
      {source === "session" ? (
        <pre>{JSON.stringify(session.data, null, 2)}</pre>
      ) : (
        <List source={source} />
      )}
    </div>
  );
}
