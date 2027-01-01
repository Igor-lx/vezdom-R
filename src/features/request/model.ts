import { canAccess, type Session } from "@/entities/session";
import { countries } from "@/shared/config/countries";
import type { Country } from "@/shared/config/types";
import {
  paymentOptions,
  photoBytes,
  photoTypes,
  requestLimits,
} from "@/shared/config/runtime/request";
import {
  isContact,
  isOptionalAmount,
  normalizeAmount,
  requiredText,
} from "@/shared/validation/fields";
import type { RequestFields, TaskImage } from "./types";

export function initialFields(country: Country): RequestFields {
  return {
    category: "",
    city: "",
    message: "",
    timing: "",
    budget: "",
    currency: countries[country].currency,
    payment: paymentOptions[0],
    name: "",
    contact: "",
    photo: null,
  };
}

export const taskRules = { ...requiredText, minLength: requestLimits.minMessage };
export const contactRules = { ...requiredText, validate: isContact };
export const budgetRules = {
  setValueAs: normalizeAmount,
  validate: isOptionalAmount,
  deps: "currency",
} as const;

export function selectRequester(session: Session) {
  return canAccess(session, "account")
    ? { owner: session.dataScope, revision: session.revision }
    : null;
}

export async function validatePhoto(file: TaskImage) {
  if (!file) return true;
  if (file.size > photoBytes) return "size";
  if (!file.size || !photoTypes.includes(file.type)) return "photo";
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    return true;
  } catch {
    return "photo";
  }
}
