import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Card, Separator, StatusIndicator, linkStyles } from "@/shared/ui";
import type { PaletteProps, SwatchProps } from "./types";
import { formatTokens } from "./formatTokens";
import styles from "./Foundations.module.scss";

const tokenSource = "src/shared/config/tuning/tokens.scss";
const tones = ["light", "dark"] as const;
const groups = ["backgrounds", "interactions"] as const;
const feedback = (["success", "warning", "error"] as const).map((kind) => ({
  kind,
  style: { color: `var(--${kind})`, backgroundColor: `var(--${kind}-bg)` },
}));
const surfaces = [
  { role: "primaryColor", light: "--primary", dark: "--on-dark" },
  { role: "secondaryColor", light: "--secondary", dark: "--accent" },
  { role: "linkSample", light: "--link", dark: "--link-dark" },
  { role: "linkHover", light: "--link-hover", dark: "--link-dark-hover" },
] as const;
const colours = {
  backgrounds: [
    "--paper",
    "--surface",
    "--dark",
    "--wash",
    "--ink",
    "--muted",
    "--muted-dark",
    "--line",
    "--rule",
    "--line-dark",
    "--veil",
  ],
  interactions: [
    "--on-primary",
    "--button-hover",
    "--outline-hover",
    "--field-hover",
    "--focus",
    "--disabled-bg",
    "--disabled-text",
    "--error-hover",
  ],
} as const;

function Swatch({ name, values, classNames }: SwatchProps) {
  const s = useStyleMap(styles, classNames);
  const swatch = { backgroundColor: `var(${name})` };
  return (
    <div className={s.swatch}>
      <span className={s.colour} style={swatch} />
      <div>
        <code>{name}</code>
        <code className={s.note}>{values[name]}</code>
      </div>
    </div>
  );
}

export function Palette({ values, classNames }: PaletteProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  const brandClasses = useRootClass(s.brand);
  return (
    <section id="palette" className={s.section}>
      <div className={s.row}>
        <h2>{t("palette")}</h2>
        <span className={s.note}>
          {t("editStyles")} <Separator /> <code className={s.path}>{tokenSource}</code>
        </span>
      </div>
      <div className={s.pair}>
        {tones.map((tone) => (
          <Card key={tone} className={clsx(s.panel, tone === "dark" && s.dark)}>
            <div className={s.row}>
              <h3>{t(tone === "dark" ? "darkSurface" : "lightSurface")}</h3>
              <BrandLink background={tone} classNames={brandClasses} />
            </div>
            <div className={s.surface}>
              {surfaces.map(({ role, [tone]: name }) => (
                <div key={name} className={s.sample}>
                  <span
                    className={clsx(
                      (role === "linkSample" || role === "linkHover") && linkStyles.appearance,
                      role === "linkHover" && s.hover,
                    )}
                  >
                    {t(role)}
                  </span>
                  <Swatch name={name} values={values} classNames={classNames} />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function ColourDetails({ values, classNames }: PaletteProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  return (
    <section id="colours" className={s.section}>
      <h2>{t("colourDetails")}</h2>
      <Card className={s.panel}>
        {groups.map((section) => (
          <div className={s.sample} key={section}>
            <h3>{t(section)}</h3>
            <div className={s.tokens}>
              {colours[section].map((name) => (
                <Swatch key={name} name={name} values={values} classNames={classNames} />
              ))}
            </div>
          </div>
        ))}
        <div className={s.sample}>
          <h3>{t("feedback")}</h3>
          <div className={s.messages}>
            {feedback.map(({ kind, style }) => (
              <div key={kind} style={style}>
                <strong>
                  <StatusIndicator tone={kind}>{t(`${kind}Sample`)}</StatusIndicator>
                </strong>
                <code>{formatTokens(values, `--${kind}`)}</code>
                <code>{formatTokens(values, `--${kind}-bg`)}</code>
                <code>{formatTokens(values, `--${kind}-light`)}</code>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
