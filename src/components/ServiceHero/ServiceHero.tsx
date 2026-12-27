import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import type { ServiceHeroProps } from "./types";
import styles from "./ServiceHero.module.scss";
import photo from "./hero.webp";
import smallPhoto from "./hero-sm.webp";

const sources = `${smallPhoto} 600w, ${photo} 1120w`;

export function ServiceHero({ headingAs: Heading = "h2", classNames }: ServiceHeroProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <section className={s.root}>
      <div className={s.copy}>
        <Heading className={s.title}>{t("hero.title")}</Heading>
        <p className={s.lead}>{t("hero.lead")}</p>
      </div>
      <img
        className={s.image}
        src={photo}
        srcSet={sources}
        sizes="(max-width: 46rem) 92vw, (max-width: 82rem) 46vw, 600px"
        width={1120}
        height={840}
        alt={t("hero.photo")}
        fetchPriority={Heading === "h1" ? "high" : "auto"}
      />
    </section>
  );
}
