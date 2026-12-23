import { useTranslation } from "react-i18next";
import { countries } from "@/shared/config/countries";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";

export function useCountryPlaceholders() {
  const { country } = useSiteLocale();
  const { t } = useTranslation("terms");
  const {
    cityExamples: [first, second],
    callingCode,
  } = countries[country];
  return {
    city: t("country.cities_example", {
      first: t(first, { ns: "cities" }),
      second: t(second, { ns: "cities" }),
    }),
    contact: t("country.contact_example", { callingCode }),
  };
}
