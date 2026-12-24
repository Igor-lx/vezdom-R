import type { CountryRegistry } from "./types";

// The URL slug selects the market. Translations live in the glossary.
export const countries = {
  montenegro: {
    region: "ME",
    callingCode: "+382",
    phoneLocal: "68 414 264",
    email: "info@vezdom.com",
    address: "4. Proleterske bb, Budva",
    timeZone: "Europe/Podgorica",
    cityExamples: ["Budva", "Becici"],
  },
} as const satisfies CountryRegistry;
