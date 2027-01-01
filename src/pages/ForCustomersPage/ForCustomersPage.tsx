import { useTranslation } from "react-i18next";
import { AboutService } from "@/components/AboutService/AboutService";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Questions } from "@/components/Questions/Questions";
import { RequestSection } from "@/components/RequestSection/RequestSection";
import { RequestForm } from "@/features/request/RequestForm";
import { ServiceCatalog } from "@/components/ServiceCatalog/ServiceCatalog";
import { ServiceHero } from "@/components/ServiceHero/ServiceHero";
import { showcaseSections } from "@/shared/config/routes";
import { useRootClass, useStyleMap } from "@/shared/styles";
import type { ForCustomersPageProps } from "./types";
import styles from "../showcase/Showcase.module.scss";

export function ForCustomersPage({ classNames }: ForCustomersPageProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const roadmapClasses = useRootClass(s.roadmap);
  const aboutClasses = useRootClass(s.about);
  const plainSectionClasses = useRootClass(s.plainSection);
  const questionClasses = useRootClass(s.questions);
  return (
    <>
      <PageTitle classNames={s} showHeading={false}>
        {t("forCustomers")}
      </PageTitle>
      <div className={s.sections}>
        <ServiceHero headingAs="h1" classNames={classNames} />
        <HowItWorks id={showcaseSections.how} classNames={roadmapClasses} />
        <ServiceCatalog id={showcaseSections.services} classNames={plainSectionClasses} />
        <AboutService id={showcaseSections.about} classNames={aboutClasses} />
        <RequestSection id={showcaseSections.request} classNames={plainSectionClasses}>
          <RequestForm reserveAccessSpace />
        </RequestSection>
        <div className={s.anchorSlot}>
          <Questions id={showcaseSections.questions} classNames={questionClasses} />
        </div>
      </div>
    </>
  );
}
