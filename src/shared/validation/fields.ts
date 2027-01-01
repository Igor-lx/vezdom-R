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

export function isContact(value: string) {
  return (
    emailAddress.safeParse(value).success ||
    /^@[a-z\d_]{5,32}$/i.test(value) ||
    (/^\+?[\d ().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, "")))
  );
}

export function isSixDigitCode(value: string) {
  return /^\d{6}$/.test(value);
}

// Keep monetary amounts as decimal strings throughout the request.
export function normalizeAmount(value: string) {
  return value.trim().replace(",", ".");
}

export function isOptionalAmount(value: string) {
  return value === "" || (/^\d+(?:\.\d{1,2})?$/.test(value) && /[1-9]/.test(value));
}
