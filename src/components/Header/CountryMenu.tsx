import { Check, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocaleLocation } from "@/features/location/useLocaleLocation";
import { countries } from "@/shared/config/countries";
import { countryKeys, localize } from "@/shared/config/locale";
import { useStyleMap } from "@/shared/styles";
import { Dropdown, Link } from "@/shared/ui";
import type { CountryMenuProps } from "./types";
import styles from "./LocaleMenu.module.scss";

export function CountryMenu({ country, classNames }: CountryMenuProps) {
  const { t } = useTranslation("countries");
  const location = useLocaleLocation();
  const s = useStyleMap(styles, classNames);
  const name = t(country);
  return (
    <Dropdown
      icon={<MapPin />}
      classNames={s}
      aria-label={t("country", { ns: "translation" }) + " " + name}
      label={
        <>
          <span className={s.name}>{name}</span>
          <span className={s.code}>{countries[country].region}</span>
        </>
      }
    >
      {countryKeys.map((key) => (
        <Link
          key={key}
          className={s.link}
          end
          preventScrollReset
          to={localize(location, { country: key })}
        >
          {t(key)}
          {key === country && <Check className={s.check} aria-hidden="true" />}
        </Link>
      ))}
    </Dropdown>
  );
}
