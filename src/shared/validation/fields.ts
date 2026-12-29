import { z } from "zod";

// Keep native email syntax checks and require a public domain with a suffix.
const emailAddress = z.email().regex(z.regexes.html5Email);

export const requiredText = {
  required: true,
  setValueAs: (value = "") => value.trim(),
} as const;

export const requiredEmail = {
  ...requiredText,
  validate: (value: string) => emailAddress.safeParse(value).success,
} as const;

export function isSixDigitCode(value: string) {
  return /^\d{6}$/.test(value);
}
