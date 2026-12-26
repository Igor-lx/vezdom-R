import { QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import { changeIdentity, dataKeys, sessionQueryKey } from "../sessionCache";

it("replaces the authenticated result atomically and invalidates only owner-bound data", async () => {
  const client = new QueryClient();
  const previous = sessionFor("provider", defaultLocale);
  const confirmed = sessionFor("customer", defaultLocale);
  const key = sessionQueryKey(defaultLocale);
  const other = sessionQueryKey({ ...defaultLocale, lang: "en" });
  client.setQueryData(key, previous);
  client.setQueryData(other, previous);
  for (const data of Object.values(dataKeys)) client.setQueryData(data, "cached");
  await changeIdentity(client, { locale: defaultLocale, session: confirmed });
  expect(client.getQueryData(key)).toEqual(confirmed);
  expect(client.getQueryData(other)).toBeUndefined();
  expect(client.getQueryData(dataKeys.requests)).toBeUndefined();
  expect(client.getQueryData(dataKeys.bookings)).toBeUndefined();
  expect(client.getQueryData(dataKeys.companies)).toBe("cached");
  await changeIdentity(client);
  expect(client.getQueryData(key)).toBeUndefined();
  expect(client.getQueryData(dataKeys.companies)).toBe("cached");
  client.clear();
});
