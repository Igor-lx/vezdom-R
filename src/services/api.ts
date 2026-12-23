import type { Language } from "@/shared/config/routes";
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
export type { Session } from "./types";
export { ApiError } from "./http";

export const api = {
  session: (lang: Language, signal?: AbortSignal) =>
    request("cabinets?version=2&lang=" + lang, sessionSchema, signal),
  logout: () => request("portal/logout", logoutSchema, undefined, {}),
  requests: (signal?: AbortSignal) => request("portal/requests", requestsSchema, signal),
  createRequest: (body: CreateRequest) =>
    request("service-requests", createdRequestSchema, undefined, body),
  companies: (signal?: AbortSignal) => request("rentals/companies", companiesSchema, signal),
  bookings: (signal?: AbortSignal) => request("rentals/mine", bookingsSchema, signal),
};
