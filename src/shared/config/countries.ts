import type { CountryRegistry } from "./types";

// The URL slug selects the market. Translations live in the glossary.
export const countries = {
  montenegro: {
    region: "ME",
    callingCode: "+382",
    cityExamples: ["Budva", "Becici"],
  },
} as const satisfies CountryRegistry;
