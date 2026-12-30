import type { ReactEventHandler } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import type { HeroContent, ServiceHeroProps } from "./types";
import styles from "./ServiceHero.module.scss";
import photo from "./hero.webp";
import smallPhoto from "./hero-sm.webp";

const customerHero: HeroContent = {
  title: "hero.title",
  lead: "hero.lead",
  photo,
  smallPhoto,
  alt: "hero.photo",
};

// Start the fade when the selected srcSet resource is ready, including cache hits.
const revealPhoto: ReactEventHandler<HTMLImageElement> = ({ currentTarget, type }) => {
  currentTarget.dataset.loaded = String(type === "load");
};

export function ServiceHero({
  headingAs: Heading = "h2",
  content = customerHero,
  classNames,
}: ServiceHeroProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <section className={s.root}>
      <div className={s.copy}>
        <Heading className={s.title}>{t(content.title)}</Heading>
        <p className={s.lead}>{t(content.lead)}</p>
      </div>
      <img
        key={content.photo}
        className={s.image}
        onLoad={revealPhoto}
        onError={revealPhoto}
        src={content.photo}
        srcSet={`${content.smallPhoto} 600w, ${content.photo} 1120w`}
        sizes="(max-width: 46rem) 92vw, (max-width: 82rem) 46vw, 600px"
        width={1120}
        height={840}
        alt={t(content.alt)}
        fetchPriority={Heading === "h1" ? "high" : "auto"}
      />
    </section>
  );
}
