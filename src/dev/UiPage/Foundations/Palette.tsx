import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import { useStyleMap } from "@/shared/styles";
import { Card, DotSeparator, linkStyles } from "@/shared/ui";
import type { PaletteProps, SwatchProps } from "./types";
import { formatTokens } from "./formatTokens";
import styles from "./Foundations.module.scss";

const tokenSource = "src/shared/styles/tokens.scss";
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
  return (
    <div className={s.swatch}>
      <span className={s.colour} style={{ backgroundColor: `var(${name})` }} />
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
  return (
    <section id="palette" className={s.section}>
      <div className={s.row}>
        <h2>{t("palette")}</h2>
        <span className={s.note}>
          {t("editStyles")} <DotSeparator /> <code className={s.path}>{tokenSource}</code>
        </span>
      </div>
      <div className={s.pair}>
        {(["light", "dark"] as const).map((tone) => (
          <Card key={tone} className={clsx(s.panel, tone === "dark" && s.dark)}>
            <div className={s.row}>
              <h3>{t(tone === "dark" ? "darkSurface" : "lightSurface")}</h3>
              <BrandLink background={tone} classNames={{ root: s.brand }} />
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
        {(["backgrounds", "interactions"] as const).map((section) => (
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
            {(["success", "warning", "error"] as const).map((kind) => (
              <div
                key={kind}
                style={{ color: `var(--${kind})`, backgroundColor: `var(--${kind}-bg)` }}
              >
                <strong>{t(`${kind}Sample`)}</strong>
                <code>{formatTokens(values, `--${kind}`)}</code>
                <code>{formatTokens(values, `--${kind}-bg`)}</code>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
