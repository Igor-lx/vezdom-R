import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Card } from "@/shared/ui";
import type { MetricsProps } from "./types";
import { formatTokens } from "./formatTokens";
import styles from "./Foundations.module.scss";

const measures = ["--icon-sm", "--icon", "--control-sm", "--control"];
const shapes = ["--radius-sm", "--radius", "--round", "--shadow", "--shadow-raised"].map(
  (name) => ({
    name,
    style: name.startsWith("--shadow")
      ? { boxShadow: `var(${name})`, backgroundColor: "var(--surface)" }
      : { borderRadius: `var(${name})` },
  }),
);

export function Metrics({ values, classNames }: MetricsProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  const spaces = Object.keys(values)
    .filter((name) => /^--space-\d+$/.test(name))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const measure = (name: string) => {
    const style = { width: `var(${name})` };
    return (
      <div key={name} className={s.measure}>
        <code>{name}</code>
        <span style={style} />
        <code className={s.note}>{values[name]}</code>
      </div>
    );
  };
  return (
    <section id="dimensions" className={s.section}>
      <h2>{t("dimensions")}</h2>
      <div className={s.pair}>
        <Card className={s.panel}>
          <h3>{t("spacing")}</h3>
          <div className={s.sample}>{spaces.map(measure)}</div>
          <div className={s.sample}>{measures.map(measure)}</div>
          <div className={s.note}>
            <code>{formatTokens(values, "--content")}</code>
            <code>{formatTokens(values, "--container-width")}</code>
            <code>{formatTokens(values, "--dialog-width")}</code>
            <code>{formatTokens(values, "--dialog-action-inset")}</code>
          </div>
        </Card>
        <Card className={s.panel}>
          <h3>{t("shapes")}</h3>
          <div className={s.shapes}>
            {shapes.map(({ name, style }) => (
              <div key={name}>
                <span className={s.block} style={style} />
                <code>{name}</code>
                <code className={s.note}>{values[name]}</code>
              </div>
            ))}
          </div>
          <code className={s.note}>
            {formatTokens(values, "--motion", "--hero-fade-duration", "--dialog-fade-duration")}
          </code>
        </Card>
      </div>
    </section>
  );
}
