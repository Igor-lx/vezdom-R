import { useId } from "react";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import { Link } from "../Link";
import { Card } from "./Card";
import type { LinkCardProps } from "./types";
import styles from "./LinkCard.module.scss";

const linkAppearance = { appearance: styles.appearance };

export function LinkCard({
  icon,
  label,
  description,
  className,
  classNames,
  ...link
}: LinkCardProps) {
  const s = useStyleMap(styles, classNames);
  const details = useId();
  return (
    <Link
      aria-label={label}
      aria-describedby={details}
      selectable
      {...link}
      className={clsx(s.root, className)}
      classNames={linkAppearance}
    >
      <Card className={s.surface}>
        {icon && (
          <span className={s.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <ArrowRight aria-hidden="true" className={s.arrow} />
        <span className={s.label}>{label}</span>
        <span className={s.description} id={details}>
          {description}
        </span>
      </Card>
    </Link>
  );
}
