import { z } from "zod";
import type { Language } from "@/shared/config/routes";
export class ApiError extends Error {
  constructor(status: number) {
    super("HTTP " + status);
    this.status = status;
  }
  readonly status: number;
}
async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
  body?: unknown,
) {
  const response = await fetch("/api/" + path, {
    signal,
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-VEZDOM-Request": "1" },
          body: JSON.stringify(body),
        }),
  });
  if (!response.ok) throw new ApiError(response.status);
  return schema.parse(await response.json());
}
const sessionSchema = z.object({
  authenticated: z.boolean(),
  display_name: z.string(),
  provider_state: z.enum(["pending", "approved", "suspended"]).nullable(),
  client: z.boolean(),
  provider: z.boolean(),
  company: z.boolean(),
  admin: z.boolean(),
  roles: z.array(z.enum(["client", "provider", "company", "admin"])),
  destinations: z.record(z.string(), z.string()),
});
export type Session = z.infer<typeof sessionSchema>;
export const api = {
  session: (lang: Language, signal?: AbortSignal) =>
    request("cabinets?version=2&lang=" + lang, sessionSchema, signal),
  logout: () => request("portal/logout", z.object({ ok: z.boolean() }), undefined, {}),
  requests: (signal?: AbortSignal) =>
    request(
      "portal/requests",
      z.object({
        requests: z.array(
          z.object({
            id: z.string(),
            category: z.string(),
            message: z.string(),
            city: z.string(),
            status: z.string(),
          }),
        ),
      }),
      signal,
    ),
  createRequest: (body: {
    message: string;
    city: string;
    category: string;
    request_key: string;
    language: Language;
  }) => request("service-requests", z.object({ id: z.string() }), undefined, body),
  companies: (signal?: AbortSignal) =>
    request(
      "rentals/companies",
      z.object({
        companies: z.array(z.object({ id: z.string(), name: z.string(), city: z.string() })),
      }),
      signal,
    ),
  bookings: (signal?: AbortSignal) =>
    request(
      "rentals/mine",
      z.object({
        bookings: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            state: z.string(),
            start: z.string(),
            end: z.string(),
          }),
        ),
      }),
      signal,
    ),
};
