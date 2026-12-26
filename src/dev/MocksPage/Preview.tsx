import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";
import { ApiError } from "@/services/api";
import { useStyleMap } from "@/shared/styles";
import type { PreviewProps } from "./types";
import styles from "./MocksPage.module.scss";

export function Preview({ query, classNames }: PreviewProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const { data, isPending, error, refetch } = query;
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
  if (Array.isArray(data) && !data.length)
    return (
      <p className={s.status} role="status">
        {t("noData", { ns: "dev" })}
      </p>
    );
  return <pre className={s.preview}>{JSON.stringify(data, null, 2)}</pre>;
}
