import type { Language, Dictionary, Localized } from "./types";

export function localize<T extends Dictionary>(rows: T, lang: Language) {
  return Object.fromEntries(
    Object.entries(rows).map(([key, row]) => [key, row[lang]]),
  ) as Localized<T>;
}
