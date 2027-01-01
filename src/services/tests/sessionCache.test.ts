import { QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import {
  changeIdentity,
  completeLogout,
  completeProviderChange,
  dataKeys,
  privateQuery,
  sessionQueryKey,
} from "../sessionCache";

it.each(["requests", "bookings"] as const)(
  "isolates %s by owner, revision and country",
  (source) => {
    const client = new QueryClient();
    const scope = { country: defaultLocale.country, owner: "one", revision: 4 };
    client.setQueryData(privateQuery(source, scope).queryKey, "private");
    expect(
      client.getQueryData(privateQuery(source, { ...scope, owner: "two" }).queryKey),
    ).toBeUndefined();
    expect(
      client.getQueryData(privateQuery(source, { ...scope, revision: 5 }).queryKey),
    ).toBeUndefined();
    expect(
      client.getQueryData(privateQuery(source, { ...scope, country: "serbia" }).queryKey),
    ).toBeUndefined();
    expect(privateQuery(source, null).enabled).toBe(false);
    client.clear();
  },
);

it("rejects provider confirmation for another owner even when revisions match", () => {
  const client = new QueryClient();
  const locale = defaultLocale;
  const current = sessionFor("customer", locale);
  client.setQueryData(sessionQueryKey(), current);
  const session = sessionFor("incomplete", locale);
  expect(completeProviderChange(client, session, current.session_revision)).toBe(false);
  expect(client.getQueryData(sessionQueryKey())).toEqual(current);
  client.clear();
});

it("ignores a late provider role after switching accounts", () => {
  const client = new QueryClient();
  const locale = defaultLocale;
  const current = { ...sessionFor("customer", locale), session_revision: 10 };
  const session = { ...sessionFor("incomplete", locale), session_revision: 9 };
  client.setQueryData(sessionQueryKey(), current);
  expect(completeProviderChange(client, session, 8)).toBe(false);
  expect(client.getQueryData(sessionQueryKey())).toEqual(current);
  client.clear();
});

it("replaces the authenticated result atomically and invalidates only owner-bound data", async () => {
  const client = new QueryClient();
  const previous = sessionFor("provider", defaultLocale);
  const confirmed = sessionFor("customer", defaultLocale);
  const key = sessionQueryKey();
  const other = sessionQueryKey({ ...defaultLocale, lang: "en" });
  client.setQueryData(key, previous);
  client.setQueryData(other, previous);
  for (const data of Object.values(dataKeys)) client.setQueryData(data, "cached");
  await changeIdentity(client, confirmed);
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
  const market = sessionQueryKey();
  const other = sessionQueryKey({ ...defaultLocale, country: "serbia" });
  const guest = { ...sessionFor("guest", defaultLocale), session_revision: 5 };
  client.setQueryData(market, guest);
  client.setQueryData(other, sessionFor("provider", defaultLocale));
  client.setQueryData(dataKeys.requests, "private");
  await completeLogout(client, 4);
  expect(client.getQueryData(market)).toEqual(guest);
  expect(client.getQueryData(other)).toBeUndefined();
  expect(client.getQueryData(dataKeys.requests)).toBeUndefined();
  client.clear();
});

it.each(["customer", "provider", "company", "admin"] as const)(
  "ignores a late logout confirmation after a new %s login",
  async (profile) => {
    const client = new QueryClient();
    const key = sessionQueryKey();
    const current = { ...sessionFor(profile, defaultLocale), session_revision: 10 };
    client.setQueryData(key, current);
    client.setQueryData(dataKeys.requests, "new owner");
    await completeLogout(client, 8);
    expect(client.getQueryData(key)).toEqual(current);
    expect(client.getQueryData(dataKeys.requests)).toBe("new owner");
    client.clear();
  },
);
