import type { SiteLocale } from "@/shared/config/types";
import { request } from "./http";
import {
  sessionSchema,
  logoutSchema,
  requestsSchema,
  createdRequestSchema,
  companiesSchema,
  bookingsSchema,
} from "./contracts";
import type { CreateRequest } from "./types";

export { ApiError } from "./http";

function logoutAt(path: string) {
  return (revision?: number) =>
    request(path, logoutSchema, undefined, { session_revision: revision });
}

export const api = {
  session: ({ lang, country }: SiteLocale, signal?: AbortSignal) =>
    request("cabinets?version=2&lang=" + lang + "&country=" + country, sessionSchema, signal),
  logout: logoutAt("portal/logout"),
  logoutCompany: logoutAt("rentals/logout"),
  logoutManager: logoutAt("workflow/admin/logout"),
  requests: (signal?: AbortSignal) => request("portal/requests", requestsSchema, signal),
  createRequest: (body: CreateRequest) =>
    request("service-requests", createdRequestSchema, undefined, body),
  companies: (signal?: AbortSignal) => request("rentals/companies", companiesSchema, signal),
  bookings: (signal?: AbortSignal) => request("rentals/mine", bookingsSchema, signal),
};
