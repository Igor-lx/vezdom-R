import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Link } from "@/shared/ui";
import { useStyleMap } from "@/shared/styles";
import type { ForCustomersPageProps } from "./types";
import styles from "./ForCustomersPage.module.scss";

export function ForCustomersPage({ classNames, examplePath }: ForCustomersPageProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <PageTitle classNames={classNames}>{t("forCustomers")}</PageTitle>
      {examplePath && (
        <Link className={s.example} to={examplePath}>
          {t("examplePage")}
        </Link>
      )}
    </>
  );
}
