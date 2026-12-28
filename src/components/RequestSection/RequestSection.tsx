import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Card } from "@/shared/ui";
import type { RequestSectionProps } from "./types";
import styles from "./RequestSection.module.scss";

export function RequestSection({
  id,
  headingAs: Heading = "h2",
  children,
  classNames,
}: RequestSectionProps) {
  const { t } = useTranslation("terms");
  const titleId = useId();
  const s = useStyleMap(styles, classNames);

  return (
    <section id={id} className={s.root} aria-labelledby={titleId}>
      <div className={s.intro}>
        <Heading id={titleId} className={s.title}>
          {t("request.submit")}
        </Heading>
        <p className={s.description}>{t("request.intro")}</p>
      </div>
      <Card className={s.panel} data-preview={children == null ? "" : undefined}>
        {children ?? t("request.form")}
      </Card>
    </section>
  );
}
