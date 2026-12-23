import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";
import { api, ApiError } from "@/services/api";
import type { ListProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./MocksPage.module.scss";

export function List({ source, classNames }: ListProps) {
  const s = useStyleMap(styles, classNames);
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
  if (isPending)
    return (
      <p className={s.status} role="status">
        {t("loading")}
      </p>
    );
  if (error)
    return (
      <div className={s.error} role="alert">
        {t("error")}
        {error instanceof ApiError &&
          " · " + t("httpStatus", { ns: "dev", status: error.status })}{" "}
        <Button size="small" variant="text" onClick={() => void refetch()}>
          {t("retry")}
        </Button>
      </div>
    );
  if (!data.length)
    return (
      <p className={s.status} role="status">
        {t("noData", { ns: "dev" })}
      </p>
    );
  return <pre className={s.preview}>{JSON.stringify(data, null, 2)}</pre>;
}
