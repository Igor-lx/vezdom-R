import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Card } from "@/shared/ui";
import type { TypographyProps } from "./types";
import { formatTokens } from "./formatTokens";
import styles from "./Foundations.module.scss";

const sizeSample = (name: string) => ({ name, style: { fontSize: `var(--${name}-size)` } });
const headings = ["hero-title", "h1", "section-title", "h2", "h3"].map(sizeSample);
const weights = ["regular", "medium", "menu-selected-weight", "strong"].map((name) => ({
  name,
  style: { fontWeight: `var(--${name})` },
}));
const sizes = [
  "country",
  "text",
  "footer",
  "button-sm",
  "breadcrumb",
  "nav",
  "label",
  "nav-sm",
  "caption",
  "caption-sm",
].map(sizeSample);

export function Typography({ values, classNames }: TypographyProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  return (
    <section id="typography" className={s.section}>
      <h2>{t("typography")}</h2>
      <div className={s.pair}>
        <Card className={s.panel}>
          <div>
            <h3>{t("typeHeadings")}</h3>
            <code>{formatTokens(values, "--font-heading")}</code>
          </div>
          {headings.map(({ name: level, style }) => (
            <div key={level}>
              <p className={s.heading} style={style}>
                {t("typeSample")}
              </p>
              <code className={s.note}>{formatTokens(values, `--${level}-size`)}</code>
            </div>
          ))}
          <code className={s.note}>
            {formatTokens(values, "--heading-leading", "--heading-spacing")}
          </code>
        </Card>
        <Card className={s.panel}>
          <div>
            <h3>{t("typeBody")}</h3>
            <code>{formatTokens(values, "--font-body")}</code>
          </div>
          {weights.map(({ name: weight, style }) => (
            <div key={weight}>
              <p style={style}>{t("bodySample")}</p>
              <code className={s.note}>{formatTokens(values, `--${weight}`)}</code>
            </div>
          ))}
          <code className={s.note}>
            {formatTokens(values, "--body-size", "--body-leading", "--control-leading")}
          </code>
        </Card>
      </div>
      <Card className={s.panel}>
        <h3>{t("typeScale")}</h3>
        <div className={s.scale}>
          {sizes.map(({ name: size, style }) => (
            <div className={s.text} key={size}>
              <span style={style}>{t("typeSample")}</span>
              <code className={s.note}>{formatTokens(values, `--${size}-size`)}</code>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
