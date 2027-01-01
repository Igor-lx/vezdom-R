import type { pages } from "./routes";
import type { countries } from "./countries";
import type { Language, CityKey } from "../i18n/types";
export type { Language };
export type CountryRegistry = Record<
  string,
  {
    region: string;
    callingCode: `+${number}`;
    currency: string;
    cityExamples: readonly [CityKey, CityKey];
  }
>;
export type Country = keyof typeof countries;
export type Currency = (typeof countries)[Country]["currency"] | "EUR";
export type SiteLocale = { country: Country; lang: Language };
export type ResolvedLocale = SiteLocale | null;
export type LocaleChange = Partial<SiteLocale>;
export type LanguageProps = { lang: Language };
export type PageId = keyof typeof pages;
export type LocalizableLocation = Pick<Location, "pathname" | "search" | "hash">;
