import { apiEndpoints } from "@/shared/config/runtime/api";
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
    request(
      apiEndpoints.session + "?version=2&lang=" + lang + "&country=" + country,
      sessionSchema,
      signal,
    ),
  logout: logoutAt(apiEndpoints.logout.account),
  becomeProvider: ({ lang, country }: SiteLocale, revision: number) =>
    request(
      apiEndpoints.becomeProvider + "?lang=" + lang + "&country=" + country,
      sessionSchema,
      undefined,
      { session_revision: revision },
    ),
  logoutCompany: logoutAt(apiEndpoints.logout.company),
  logoutManager: logoutAt(apiEndpoints.logout.manager),
  requests: (signal?: AbortSignal) => request(apiEndpoints.requests, requestsSchema, signal),
  createRequest: (body: CreateRequest) =>
    request(apiEndpoints.createRequest, createdRequestSchema, undefined, body),
  companies: (signal?: AbortSignal) => request(apiEndpoints.companies, companiesSchema, signal),
  bookings: (signal?: AbortSignal) => request(apiEndpoints.bookings, bookingsSchema, signal),
};
