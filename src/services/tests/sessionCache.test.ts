import { QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import {
  changeIdentity,
  completeLogout,
  completeProviderJoin,
  dataKeys,
  sessionQueryKey,
} from "../sessionCache";

it("ignores a late provider role after switching accounts", () => {
  const client = new QueryClient();
  const locale = defaultLocale;
  const current = { ...sessionFor("customer", locale), session_revision: 10 };
  const session = { ...sessionFor("incomplete", locale), session_revision: 9 };
  client.setQueryData(sessionQueryKey(locale), current);
  expect(completeProviderJoin(client, { locale, session }, 8)).toBe(false);
  expect(client.getQueryData(sessionQueryKey(locale))).toEqual(current);
  client.clear();
});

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

it("clears private results and other markets when a refresh observed logout first", async () => {
  const client = new QueryClient();
  const market = sessionQueryKey(defaultLocale);
  const other = sessionQueryKey({ ...defaultLocale, country: "serbia" });
  const guest = { ...sessionFor("guest", defaultLocale), session_revision: 5 };
  client.setQueryData(market, guest);
  client.setQueryData(other, sessionFor("provider", defaultLocale));
  client.setQueryData(dataKeys.requests, "private");
  await completeLogout(client, { ...defaultLocale, lang: "en" }, 4);
  expect(client.getQueryData(market)).toEqual(guest);
  expect(client.getQueryData(other)).toBeUndefined();
  expect(client.getQueryData(dataKeys.requests)).toBeUndefined();
  client.clear();
});

it.each(["customer", "provider", "company", "admin"] as const)(
  "ignores a late logout confirmation after a new %s login",
  async (profile) => {
    const client = new QueryClient();
    const key = sessionQueryKey(defaultLocale);
    const current = { ...sessionFor(profile, defaultLocale), session_revision: 10 };
    client.setQueryData(key, current);
    client.setQueryData(dataKeys.requests, "new owner");
    await completeLogout(client, defaultLocale, 8);
    expect(client.getQueryData(key)).toEqual(current);
    expect(client.getQueryData(dataKeys.requests)).toBe("new owner");
    client.clear();
  },
);
