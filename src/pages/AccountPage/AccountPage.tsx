import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useSessionSelection } from "@/entities/session";
import { selectPersonalCabinets } from "@/features/session/model";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { Link } from "@/shared/ui";
import type { AccountPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./AccountPage.module.scss";

export function AccountPage({ classNames }: AccountPageProps) {
  const { t } = useTranslation();
  const locale = useSiteLocale();
  const state = useSessionSelection(selectPersonalCabinets);
  const label = state.status === "ready" && state.value ? state.value.customer : "account";
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <PageTitle classNames={classNames}>{t(label, { ns: "terms" })}</PageTitle>
      <Link className={s.requests} to={href("customer", locale)}>
        {t("customer")}
      </Link>
    </>
  );
}
