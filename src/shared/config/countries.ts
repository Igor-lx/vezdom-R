import type { Country, CountryRegistry, Currency } from "./types";

// The URL slug selects the market. Translations live in the glossary.
export const countries = {
  montenegro: {
    region: "ME",
    callingCode: "+382",
    currency: "EUR",
    cityExamples: ["Budva", "Becici"],
  },
  serbia: {
    region: "RS",
    callingCode: "+381",
    currency: "RSD",
    cityExamples: ["Belgrade", "NoviSad"],
  },
} as const satisfies CountryRegistry;

export function currencyOptions(country: Country): readonly Currency[] {
  const local = countries[country].currency;
  return local === "EUR" ? [local] : [local, "EUR"];
}

export function acceptsCurrency(country: Country, currency?: Currency) {
  return currency !== undefined && currencyOptions(country).includes(currency);
}
