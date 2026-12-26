import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, buttonStyles, Card, type ButtonVariant } from "@/shared/ui";
import type { ButtonStatesProps } from "./types";
import styles from "./ButtonStates.module.scss";

const states = ["defaultState", "hover", "compact", "disabled"] as const;
const variants = Object.keys(buttonStyles) as ButtonVariant[];

export function ButtonStates({ onExample, classNames }: ButtonStatesProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  return (
    <section id="states" className={s.root}>
      <h2>{t("states")}</h2>
      <Card className={s.matrix}>
        {states.map((state) => (
          <div className={s.group} role="group" aria-label={t(state)} key={state}>
            <h3>{t(state)}</h3>
            {variants.map((variant) => (
              <Button
                key={variant}
                variant={variant}
                size={state === "compact" ? "small" : "normal"}
                disabled={state === "disabled"}
                className={state === "hover" ? s[variant] : undefined}
                onClick={onExample}
              >
                {t(variant)}
              </Button>
            ))}
          </div>
        ))}
      </Card>
    </section>
  );
}
