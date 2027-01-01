import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { requestListOptions, requestStatusKey } from "@/entities/requests";
import { useDataScope } from "@/entities/session";
import { useStyleMap } from "@/shared/styles";
import { Button } from "@/shared/ui";
import type { RequestListProps } from "./types";
import styles from "./AccountPage.module.scss";

export function RequestList({ classNames }: RequestListProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const query = useQuery(requestListOptions(useDataScope()));

  if (query.isPending) return <p role="status">{t("loading")}</p>;
  if (query.isError) {
    return (
      <div role="alert">
        {t("error")}
        <Button
          size="small"
          variant="text"
          loading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {t("retry")}
        </Button>
      </div>
    );
  }
  if (!query.data.length) return <p role="status">{t("account.empty", { ns: "terms" })}</p>;

  return (
    <ul className={s.list}>
      {query.data.map(({ id, city, message, status }) => (
        <li key={id} className={s.row}>
          <span>{message}</span>
          <span className={s.city}>{city}</span>
          <span className={s.status}>{t(requestStatusKey(status), { ns: "terms" })}</span>
        </li>
      ))}
    </ul>
  );
}
