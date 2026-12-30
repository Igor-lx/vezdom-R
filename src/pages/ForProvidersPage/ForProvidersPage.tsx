import { useTranslation } from "react-i18next";
import { AboutService } from "@/components/AboutService/AboutService";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { JoinSection } from "@/components/JoinSection/JoinSection";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Questions } from "@/components/Questions/Questions";
import { ServiceHero } from "@/components/ServiceHero/ServiceHero";
import { showcaseSections } from "@/shared/config/routes";
import { useRootClass, useStyleMap } from "@/shared/styles";
import styles from "../showcase/Showcase.module.scss";
import { about, hero, steps, topics } from "./content";
import type { ForProvidersPageProps } from "./types";

export function ForProvidersPage({ classNames }: ForProvidersPageProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const roadmapClasses = useRootClass(s.roadmap);
  const aboutClasses = useRootClass(s.plainSection);
  const joinClasses = useRootClass(s.join);
  const questionClasses = useRootClass(s.plainQuestions);
  return (
    <>
      <PageTitle classNames={s} showHeading={false}>
        {t("forProviders")}
      </PageTitle>
      <div className={s.sections}>
        <ServiceHero headingAs="h1" content={hero} classNames={classNames} />
        <HowItWorks id={showcaseSections.how} steps={steps} classNames={roadmapClasses} />
        <AboutService id={showcaseSections.about} {...about} classNames={aboutClasses} />
        <JoinSection id={showcaseSections.join} classNames={joinClasses} />
        <div className={s.anchorSlot}>
          <Questions id={showcaseSections.questions} topics={topics} classNames={questionClasses} />
        </div>
      </div>
    </>
  );
}
