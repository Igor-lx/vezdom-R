import { z } from "zod";
import { countryKeys } from "@/shared/config/locale";
import { acceptsCurrency, currencyOptions } from "@/shared/config/countries";
import {
  paymentOptions,
  photoBytes,
  photoTypes,
  requestLimits as limits,
} from "@/shared/config/runtime/request";
import { services } from "@/shared/config/services";
import { isContact, isOptionalAmount, normalizeAmount } from "@/shared/validation/fields";

const sessionRoles = ["client", "provider", "company", "admin"] as const;

export const sessionRevisionSchema = z.object({ session_revision: z.int().nonnegative() });
export const sessionSchema = z
  .object({
    authenticated: z.boolean(),
    ...sessionRevisionSchema.shape,
    data_scope: z.string().trim().min(1),
    auth_method: z.enum(["email", "telegram"]).nullish(),
    display_name: z.string(),
    provider_state: z.enum(["pending", "approved", "suspended"]).nullable(),
    client: z.boolean(),
    provider: z.boolean(),
    company: z.boolean(),
    admin: z.boolean(),
    roles: z.array(z.enum(sessionRoles)),
    destinations: z.record(z.string(), z.string().regex(/^\/(?![\\/])[^\\\s]*$/)),
  })
  .refine(
    (data) =>
      data.client === data.authenticated &&
      (data.provider || data.provider_state === null) &&
      (data.authenticated || (!data.provider && !data.auth_method)),
    {
      message: "Inconsistent account or provider status",
    },
  )
  .refine(
    (data) =>
      new Set(data.roles).size === data.roles.length &&
      sessionRoles.every((role) => data[role] === data.roles.includes(role)),
    {
      message: "Session roles disagree with permissions",
    },
  )
  .refine(({ roles, destinations }) => roles.every((role) => Object.hasOwn(destinations, role)), {
    message: "Missing destination for a session role",
    path: ["destinations"],
  });

export const requestSchema = z.object({
  country: z.enum(countryKeys),
  request_key: z.uuid(),
  message: z.string().trim().min(1),
  city: z.string().trim().min(1).max(limits.city),
  category: z.string().refine((value) => services.some((service) => service.category === value)),
});

// The developer fixture only needs the summary above. Customer forms send the full task.
export const customerRequestSchema = requestSchema
  .extend({
    category: z.enum(services.map((service) => service.category)),
    message: z.string().trim().min(limits.minMessage).max(limits.message),
    name: z.string().trim().max(limits.name),
    contact: z.string().trim().max(limits.contact).refine(isContact),
    timing: z.string().trim().max(limits.timing),
    budget: z.string().max(limits.budget).transform(normalizeAmount).refine(isOptionalAmount),
    currency: z.enum([...new Set(countryKeys.flatMap(currencyOptions))]).optional(),
    payment: z.enum(paymentOptions),
    photo: z.file().min(1).max(photoBytes).mime(photoTypes).nullable(),
  })
  .refine(({ country, budget, currency }) => !budget || acceptsCurrency(country, currency), {
    path: ["currency"],
  })
  .transform(({ currency, ...fields }) => ({
    ...fields,
    currency: fields.budget ? currency : undefined,
  }));

export const logoutSchema = z.object({ ok: z.literal(true) });
export const createdRequestSchema = z.object({ id: z.string().trim().min(1) });
export const requestsSchema = z.object({
  requests: z.array(
    z.object({
      id: z.string(),
      category: z.string(),
      message: z.string(),
      city: z.string(),
      status: z.string(),
    }),
  ),
});
export const companiesSchema = z.object({
  companies: z.array(z.object({ id: z.string(), name: z.string(), city: z.string() })),
});
export const bookingsSchema = z.object({
  bookings: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      state: z.string(),
      start: z.string(),
      end: z.string(),
    }),
  ),
});
