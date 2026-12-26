import { z } from "zod";

export const sessionRevisionSchema = z.object({ session_revision: z.int().nonnegative() });
export const sessionSchema = z
  .object({
    authenticated: z.boolean(),
    ...sessionRevisionSchema.partial().shape,
    auth_method: z.enum(["email", "telegram"]).nullish(),
    has_guest_history: z.boolean().optional(),
    display_name: z.string(),
    provider_state: z.enum(["pending", "approved", "suspended"]).nullable(),
    client: z.literal(true),
    provider: z.boolean(),
    company: z.boolean(),
    admin: z.boolean(),
    roles: z.array(z.enum(["client", "provider", "company", "admin"])),
    destinations: z.record(z.string(), z.string().regex(/^\/(?![\\/])[^\\\s]*$/)),
  })
  .refine(
    (data) =>
      (data.provider || data.provider_state === null) &&
      (data.authenticated || (!data.provider && !data.auth_method)),
    {
      message: "Inconsistent account or provider status",
    },
  )
  .refine(
    (data) =>
      new Set(data.roles).size === data.roles.length &&
      (["client", "provider", "company", "admin"] as const).every(
        (role) => data[role] === data.roles.includes(role),
      ),
    {
      message: "Session roles disagree with permissions",
    },
  )
  .refine(({ roles, destinations }) => roles.every((role) => Object.hasOwn(destinations, role)), {
    message: "Missing destination for a session role",
    path: ["destinations"],
  });

export const requestSchema = z.object({
  request_key: z.uuid(),
  message: z.string().trim().min(1),
  city: z.string().trim().min(1),
  category: z.string(),
});

export const logoutSchema = z.object({ ok: z.literal(true) });
export const createdRequestSchema = z.object({ id: z.string() });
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
