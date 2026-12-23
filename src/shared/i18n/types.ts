import type { languages, glossary, cityNames } from "./glossary";
import type { Country } from "../config/types";
export type Language = keyof typeof languages;
export type CityKey = keyof typeof cityNames;
export type CountryNames = Record<Country, Label>;
export type Label = Record<Language, string>;
export type Dictionary = Record<string, Label>;
export type Localized<T extends Dictionary> = { [K in keyof T]: string };
export type Resources = Record<
  Language,
  {
    translation: Localized<typeof glossary.translation>;
    terms: Localized<typeof glossary.terms>;
    cities: Localized<typeof glossary.cityNames>;
    countries: Localized<typeof glossary.countryNames>;
    services: Localized<typeof glossary.serviceNames>;
  }
>;
export type TermKey = keyof typeof glossary.terms;
