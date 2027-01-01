import { apiEndpoints } from "@/shared/config/runtime/api";
import type { Country, SiteLocale } from "@/shared/config/types";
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

function requestBody(body: CreateRequest) {
  if (!("photo" in body)) return body;
  const { photo, ...fields } = body;
  const data = new FormData();
  data.set("request", JSON.stringify(fields));
  if (photo) data.set("photo", photo);
  return data;
}

function logoutAt(path: string) {
  return (revision: number) =>
    request(path, logoutSchema, undefined, { session_revision: revision });
}

function providerChange(path: string) {
  return ({ lang, country }: SiteLocale, revision: number) =>
    request(path + "?lang=" + lang + "&country=" + country, sessionSchema, undefined, {
      session_revision: revision,
    });
}

export const api = {
  session: (locale?: SiteLocale, signal?: AbortSignal) =>
    request(
      apiEndpoints.session +
        "?version=2" +
        (locale ? "&lang=" + locale.lang + "&country=" + locale.country : ""),
      sessionSchema,
      signal,
    ),
  logout: logoutAt(apiEndpoints.logout.account),
  becomeProvider: providerChange(apiEndpoints.becomeProvider),
  submitProviderProfile: providerChange(apiEndpoints.submitProviderProfile),
  logoutCompany: logoutAt(apiEndpoints.logout.company),
  logoutManager: logoutAt(apiEndpoints.logout.manager),
  requests: (country: Country, signal?: AbortSignal) =>
    request(apiEndpoints.requests + "?country=" + country, requestsSchema, signal),
  createRequest: (body: CreateRequest) =>
    request(apiEndpoints.createRequest, createdRequestSchema, undefined, requestBody(body)),
  companies: (country: Country, signal?: AbortSignal) =>
    request(apiEndpoints.companies + "?country=" + country, companiesSchema, signal),
  bookings: (country: Country, signal?: AbortSignal) =>
    request(apiEndpoints.bookings + "?country=" + country, bookingsSchema, signal),
};
