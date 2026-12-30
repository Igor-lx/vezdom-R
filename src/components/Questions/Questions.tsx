import { useId, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { SupportContact } from "@/components/SupportContact/SupportContact";
import { useStyleMap } from "@/shared/styles";
import { Accordion } from "@/shared/ui";
import type { QuestionsProps } from "./types";
import styles from "./Questions.module.scss";

const customerTopics = [
  "cost",
  "rematch",
  "payment",
  "documents",
  "location",
  "contact",
  "result",
  "cancel",
] as const;

export function Questions({ id, items, topics = customerTopics, classNames }: QuestionsProps) {
  const { t } = useTranslation("terms");
  const titleId = useId();
  const s = useStyleMap(styles, classNames);
  const accordionClasses = useMemo(
    () => ({
      root: s.accordion,
      header: s.accordionHeader,
      collapseAll: s.collapseAll,
      item: s.item,
      summary: s.summary,
      content: s.content,
      icon: s.icon,
    }),
    [s],
  );
  const questions =
    items ??
    topics.map((topic) => ({
      id: topic,
      label: t(`faq.${topic}`),
      content: t(`faq.${topic}.answer`),
    }));
  if (!questions.length) return null;

  return (
    <section id={id} className={s.root} aria-labelledby={titleId}>
      <Accordion
        heading={
          <h2 id={titleId} className={s.title}>
            {t("faq.title")}
          </h2>
        }
        collapseAllLabel={t("collapseAll")}
        items={questions}
        multiple
        classNames={accordionClasses}
      />
      <div className={s.contact}>
        <div>
          <h3>{t("faq.more")}</h3>
          <p className={s.description}>{t("faq.help")}</p>
        </div>
        <SupportContact classNames={s} />
      </div>
    </section>
  );
}
