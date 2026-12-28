import { useTranslation } from "react-i18next";
import { ContactList } from "@/components/ContactList/ContactList";
import { InformationLayout } from "@/components/InformationLayout/InformationLayout";
import type { InformationStyles } from "@/components/InformationLayout/types";

export function AboutCompanyPage({ classNames }: InformationStyles) {
  const { t } = useTranslation("terms");
  return (
    <InformationLayout heading={t("aboutCompany")} classNames={classNames}>
      <p>
        <strong>{t("company.intro")}</strong>
      </p>
      <p>{t("company.services")}</p>
      <p>{t("company.goal")}</p>
      <p>{t("company.process")}</p>
      <p>{t("company.cost")}</p>
      <h2>{t("footerContacts", { ns: "translation" })}</h2>
      <ContactList />
    </InformationLayout>
  );
}
