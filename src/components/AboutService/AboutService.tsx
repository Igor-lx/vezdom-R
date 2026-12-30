import { CircleCheck, MapPin, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import type { AboutServiceProps } from "./types";
import styles from "./AboutService.module.scss";

const customerDetails = [
  { title: "about.payment", description: "about.payment.text", icon: Wallet },
  { title: "about.matching", description: "about.matching.text", icon: CircleCheck },
  { title: "about.location", description: "about.location.text", icon: MapPin },
] as const;

export function AboutService({
  id,
  title = "about.title",
  intro = "about.intro",
  details = customerDetails,
  classNames,
}: AboutServiceProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <section id={id} className={s.root}>
      <div className={s.intro}>
        <h2 className={s.title}>{t(title)}</h2>
        <p className={s.description}>{t(intro)}</p>
      </div>
      <div className={s.details}>
        {details.map(({ title, description, icon: Icon }) => (
          <div className={s.item} key={title}>
            <Icon aria-hidden="true" />
            <h3 className={s.heading}>{t(title)}</h3>
            <p className={s.description}>{t(description)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
