import { z } from "zod";

export const sessionSchema = z
  .object({
    authenticated: z.boolean(),
    display_name: z.string(),
    provider_state: z.enum(["pending", "approved", "suspended"]).nullable(),
    client: z.boolean(),
    provider: z.boolean(),
    company: z.boolean(),
    admin: z.boolean(),
    roles: z.array(z.enum(["client", "provider", "company", "admin"])),
    destinations: z.record(z.string(), z.string().regex(/^\/(?![\\/])[^\\\s]*$/)),
  })
  .refine(({ roles, destinations }) => roles.every((role) => Object.hasOwn(destinations, role)), {
    message: "Missing destination for a session role",
    path: ["destinations"],
  });
export type Session = z.infer<typeof sessionSchema>;

export const requestSchema = z.object({
  request_key: z.uuid(),
  message: z.string().trim().min(1),
  city: z.string().trim().min(1),
  category: z.string(),
});
export type RequestDraft = z.infer<typeof requestSchema>;

export const logoutSchema = z.object({ ok: z.boolean() });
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
