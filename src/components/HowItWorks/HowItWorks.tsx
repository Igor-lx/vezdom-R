import { ClipboardPenLine, Handshake, UserRoundSearch } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import type { HowItWorksProps } from "./types";
import styles from "./HowItWorks.module.scss";

const customerSteps = [
  { title: "steps.describe", description: "steps.describeText", icon: ClipboardPenLine },
  { title: "steps.match", description: "steps.matchText", icon: UserRoundSearch },
  { title: "steps.confirm", description: "steps.confirmText", icon: Handshake },
] as const;

export function HowItWorks({ id, steps = customerSteps, classNames }: HowItWorksProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <section id={id} className={s.root}>
      <h2 className={s.title}>{t("how")}</h2>
      <ol className={s.steps} role="list">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title} className={s.step}>
            <span className={s.marker} data-selection="ui" aria-hidden="true">
              <Icon />
              <span>{index + 1}</span>
            </span>
            <h3 className={s.heading}>{t(title)}</h3>
            <p className={s.description}>{t(description)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
