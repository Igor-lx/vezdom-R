import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button } from "@/shared/ui";
import type { JoinSectionProps } from "./types";
import styles from "./JoinSection.module.scss";

export function JoinSection({ id, classNames }: JoinSectionProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const titleId = useId();
  const label = t("provider.become");
  return (
    <section id={id} className={s.root} aria-labelledby={titleId}>
      <div className={s.intro}>
        <h2 id={titleId} className={s.title}>
          {label}
        </h2>
        <p className={s.description}>{t("join.intro")}</p>
      </div>
      <Button className={s.action} disabled>
        {label}
      </Button>
    </section>
  );
}
