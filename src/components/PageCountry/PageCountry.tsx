import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { SiteLocaleContext } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Separator } from "@/shared/ui";
import type { PageCountryProps } from "./types";
import styles from "./PageCountry.module.scss";

export function PageCountry({ classNames }: PageCountryProps) {
  const s = useStyleMap(styles, classNames);
  const locale = useContext(SiteLocaleContext);
  const { t } = useTranslation("countries");
  if (!locale) return null;
  return (
    <p className={s.root} data-country={locale.country} data-selection="ui">
      <Separator />
      {t(locale.country)}
    </p>
  );
}
