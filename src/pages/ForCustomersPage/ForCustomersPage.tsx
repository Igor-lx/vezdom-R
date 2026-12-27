import { useTranslation } from "react-i18next";
import { AboutService } from "@/components/AboutService/AboutService";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { ServiceCatalog } from "@/components/ServiceCatalog/ServiceCatalog";
import { ServiceHero } from "@/components/ServiceHero/ServiceHero";
import { showcaseSections } from "@/shared/config/routes";
import { useRootClass, useStyleMap } from "@/shared/styles";
import type { ForCustomersPageProps } from "./types";
import styles from "./ForCustomersPage.module.scss";

export function ForCustomersPage({ classNames }: ForCustomersPageProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const roadmapClasses = useRootClass(s.roadmap);
  const aboutClasses = useRootClass(s.about);
  return (
    <>
      <PageTitle classNames={s} showHeading={false}>
        {t("forCustomers")}
      </PageTitle>
      <div className={s.sections}>
        <ServiceHero headingAs="h1" classNames={classNames} />
        <HowItWorks id={showcaseSections.how} classNames={roadmapClasses} />
        <ServiceCatalog id={showcaseSections.services} />
        <div className={s.anchorSlot}>
          <AboutService id={showcaseSections.about} classNames={aboutClasses} />
        </div>
      </div>
    </>
  );
}
