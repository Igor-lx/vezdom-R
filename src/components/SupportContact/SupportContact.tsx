import { Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSectionPages } from "@/shared/navigation/useSectionPages";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { buttonStyles, Link } from "@/shared/ui";
import type { SupportContactProps } from "./types";
import styles from "./SupportContact.module.scss";

export function SupportContact({ variant = "primary", classNames }: SupportContactProps) {
  const { t } = useTranslation("terms");
  const locale = useSiteLocale();
  const pages = useSectionPages();
  const s = useStyleMap(styles, classNames);
  const label = t("support.contact");
  return (
    <Link
      to={href(pages.support, locale)}
      classNames={buttonStyles[variant]}
      className={s.support}
      data-action="support"
      aria-label={label}
      title={variant === "text" ? label : undefined}
    >
      <Mail aria-hidden="true" />
      <span className={s.supportLabel}>{label}</span>
    </Link>
  );
}
