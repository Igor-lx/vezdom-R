import { describe, expect, it } from "vitest";
import { sessionSchema, requestSchema, customerRequestSchema } from "../contracts";

const session = {
  session_revision: 1,
  data_scope: "test-owner",
  authenticated: true,
  display_name: "Name",
  provider_state: null,
  client: true,
  admin: false,
  company: false,
  provider: false,
  roles: ["client"],
  destinations: { client: "/montenegro/ru/account" },
};

describe("session destinations", () => {
  it("allows a role before profile submission only for a personal account", () => {
    const incomplete = {
      ...session,
      provider: true,
      roles: ["client", "provider"],
      destinations: { ...session.destinations, provider: "/provider" },
    };
    expect(sessionSchema.safeParse(incomplete).success).toBe(true);
    expect(sessionSchema.safeParse({ ...incomplete, authenticated: false }).success).toBe(false);
  });
  it("accepts local paths and requires a destination for each role", () => {
    expect(sessionSchema.safeParse(session).success).toBe(true);
    expect(sessionSchema.safeParse({ ...session, roles: ["client", "provider"] }).success).toBe(
      false,
    );
  });
  it.each(["https://example.org", "//example.org", "/\\example.org", "", "page"])(
    "rejects invalid destinations (%s)",
    (client) => {
      expect(sessionSchema.safeParse({ ...session, destinations: { client } }).success).toBe(false);
    },
  );
});
describe("customer request", () => {
  const task = {
    country: "serbia",
    request_key: crypto.randomUUID(),
    category: "other",
    city: " Novi Sad ",
    message: " Please help with a task ",
    contact: "test@example.com",
    name: "",
    payment: "discuss",
    timing: "",
    budget: "",
    photo: null,
  };
  it.each(["@user_name", " test@example.com ", "+381 (60) 123-4567"])(
    "allows a single contact %s and explicit other",
    (contact) => {
      expect(customerRequestSchema.parse({ ...task, contact })).toMatchObject({
        category: "other",
        city: "Novi Sad",
        contact: contact.trim(),
      });
    },
  );
  it.each([
    ["montenegro", "EUR"],
    ["serbia", "EUR"],
    ["serbia", "RSD"],
  ])("accepts an amount for %s in %s", (country, currency) => {
    expect(
      customerRequestSchema.parse({ ...task, country, currency, budget: " 80,50 " }),
    ).toMatchObject({ budget: "80.50", currency });
  });
  it("discards a currency without an amount", () => {
    expect(
      customerRequestSchema.parse({ ...task, currency: "RSD", budget: "  " }).currency,
    ).toBeUndefined();
  });
  it.each([
    { budget: "100" },
    { budget: "100", currency: "USD" },
    { budget: "100", currency: "RSD", country: "montenegro" },
    { budget: "80 €", currency: "EUR" },
    { budget: "-10", currency: "EUR" },
    { budget: "0.00", currency: "EUR" },
    { budget: "1,234", currency: "EUR" },
    { category: "" },
    { category: undefined },
    { category: "invalid" },
    { city: "  " },
    { message: "  too short  " },
    { contact: "" },
    { contact: "12345" },
    { contact: "email@" },
    { payment: "invalid" },
  ])("rejects incomplete or invalid data %o", (patch) => {
    expect(customerRequestSchema.safeParse({ ...task, ...patch }).success).toBe(false);
  });
});

it("validates and trims a request before the mock store receives it", () => {
  const draft = {
    country: "montenegro",
    request_key: crypto.randomUUID(),
    category: "home",
    city: " Kotor ",
    message: "  Task ",
  };
  expect(requestSchema.parse(draft)).toMatchObject({ city: "Kotor", message: "Task" });
  expect(requestSchema.safeParse({ ...draft, message: "   " }).success).toBe(false);
});

it.each([
  { session_revision: undefined },
  { session_revision: -1 },
  { session_revision: 0.5 },
  { data_scope: undefined },
  { data_scope: " " },
  { client: false, roles: [] },
  { provider: true, roles: ["provider"], destinations: { provider: "/provider" } },
  { roles: ["client", "client"] },
  { provider_state: "approved" },
  { authenticated: false, auth_method: "email" },
  { company: true },
  {
    authenticated: false,
    provider: true,
    provider_state: "pending",
    roles: ["client", "provider"],
    destinations: { ...session.destinations, provider: "/provider" },
  },
])("rejects contradictory session flags %o", (patch) => {
  expect(sessionSchema.safeParse({ ...session, ...patch }).success).toBe(false);
});
