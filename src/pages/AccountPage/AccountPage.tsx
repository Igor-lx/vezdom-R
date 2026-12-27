import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useSessionSelection } from "@/entities/session";
import { selectPersonalCabinets } from "@/features/session/model";
import { RequestList } from "./RequestList";
import type { AccountPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./AccountPage.module.scss";

export function AccountPage({ classNames }: AccountPageProps) {
  const { t } = useTranslation();
  const state = useSessionSelection(selectPersonalCabinets);
  const label = state.status === "ready" && state.value ? state.value.customer : "account";
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <PageTitle classNames={classNames}>{t(label, { ns: "terms" })}</PageTitle>
      <section className={s.requests}>
        <h2>{t("account.requests", { ns: "terms" })}</h2>
        <RequestList classNames={classNames} />
      </section>
    </>
  );
}
