import { expect, it, vi } from "vitest";
import { createMockStore } from "../store";
import { defaultEmail, sessionFor } from "../data/scenarios";
import { defaultLocale } from "@/shared/config/locale";

it.each(["email", "telegram"] as const)(
  "requires explicit registration for a new %s identity",
  (method) => {
    const store = createMockStore();
    const email = "never-used@example.com";
    if (method === "telegram") store.setLoginProfile("newTelegram");
    const guest = store.session(defaultLocale);
    const history = store.telegramAccounts();
    const proof = store.verify({ method, email });
    expect(proof?.known).toBe(false);
    expect(proof?.commit("signIn", "provider")).toBe(false);
    expect(store.session(defaultLocale)).toEqual(guest);
    expect(store.telegramAccounts()).toEqual(history);
    expect(proof?.commit("register", "provider")).toBe(true);
    expect(store.session(defaultLocale).roles).toEqual(["client", "provider"]);
    expect(proof?.commit("register", "customer")).toBe(false);
    store.update({ profile: "guest" });
    const known = store.verify({ method, email });
    expect(known?.known).toBe(true);
    expect(known?.commit("signIn", "customer")).toBe(true);
    expect(store.session(defaultLocale).roles).toEqual(["client", "provider"]);
  },
);

it("discards stale verification after expiry or an identity change", () => {
  const store = createMockStore();
  const login = { method: "email", email: "time@example.com" } as const;
  const proof = store.verify(login);
  store.reset();
  expect(proof?.commit("register", "customer")).toBe(false);
  vi.useFakeTimers();
  try {
    const fresh = store.verify(login);
    vi.advanceTimersByTime(10 * 60_000);
    expect(fresh?.commit("register", "customer")).toBe(false);
    expect(store.verify(login)?.known).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});

it("keeps the owner's opaque scope stable across locales and separates market data", () => {
  const store = createMockStore();
  store.verify({ method: "email", email: "private@example.com" })?.commit("register", "customer");
  const first = store.session(defaultLocale);
  expect(first.data_scope).not.toContain("@");
  expect(store.session({ country: "serbia", lang: "en" }).data_scope).toBe(first.data_scope);
  const id = store.create({
    country: "serbia",
    request_key: crypto.randomUUID(),
    category: "home",
    message: "Paint",
    city: "Belgrade",
  });
  expect(store.requests("serbia").map((item) => item.id)).toContain(id);
  expect(store.requests("montenegro").map((item) => item.id)).not.toContain(id);
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: "another@example.com" })?.commit("register", "customer");
  expect(store.session(defaultLocale).data_scope).not.toBe(first.data_scope);
  expect(store.requests("serbia").map((item) => item.id)).not.toContain(id);
});

it("submits only the current provider's profile and retains its review status on login", () => {
  const store = createMockStore();
  const email = { method: "email", email: "worker@example.com" } as const;
  store.verify(email)?.commit("register", "provider");
  const session = store.session(defaultLocale);
  expect(store.submitProviderProfile(session.session_revision)).toBe(true);
  expect(store.submitProviderProfile(session.session_revision)).toBe(false);
  store.update({ profile: "guest" });
  store.verify(email)?.commit("signIn", "customer");
  expect(store.session(defaultLocale)).toMatchObject({
    data_scope: session.data_scope,
    auth_method: "email",
    provider_state: "pending",
  });
});

it.each(["guest", "customer", "company", "admin", "suspended"] as const)(
  "rejects profile submission for %s",
  (profile) => {
    const store = createMockStore();
    store.update({ profile });
    const before = store.session(defaultLocale);
    expect(store.submitProviderProfile(before.session_revision)).toBe(false);
    expect(store.session(defaultLocale)).toEqual(before);
  },
);

it("adds a provider role only to the same personal session and retains its identity", () => {
  const store = createMockStore();
  expect(store.becomeProvider(store.get().revision)).toBe(false);
  store.verify({ method: "email", email: "worker@example.com" })?.commit("register", "customer");
  const previous = store.get().revision;
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: "other@example.com" })?.commit("register", "customer");
  expect(store.becomeProvider(previous)).toBe(false);
  expect(store.session(defaultLocale).provider).toBe(false);
  expect(store.becomeProvider(store.get().revision)).toBe(true);
  const upgraded = store.session(defaultLocale);
  expect(upgraded).toMatchObject({
    display_name: "other@example.com",
    auth_method: "email",
    roles: ["client", "provider"],
    provider_state: null,
  });
  expect(store.becomeProvider(store.get().revision)).toBe(true);
  expect(store.session(defaultLocale)).toEqual(upgraded);
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: "other@example.com" })?.commit("register", "customer");
  expect(store.session(defaultLocale).provider).toBe(true);
});

it("upgrades the same account, retains requests and roles across logout and clears them on reset", () => {
  const store = createMockStore();
  const draft = {
    request_key: crypto.randomUUID(),
    country: defaultLocale.country,
    message: "Тест",
    city: "Bar",
    category: "home",
  };
  store.verify({ method: "email", email: defaultEmail })?.commit("signIn", "customer");
  const firstId = store.create(draft);
  const customerId = store.create({ ...draft, request_key: crypto.randomUUID() });
  store.update({ profile: "guest" });
  store.verify({ method: "telegram" })?.commit("register", "provider");
  expect(store.create(draft)).toBe(firstId);
  expect(
    store
      .requests(defaultLocale.country)
      .slice(0, 2)
      .map((request) => request.id),
  ).toEqual([customerId, firstId]);
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: defaultEmail })?.commit("signIn", "customer");
  expect(store.session(defaultLocale)).toMatchObject({
    roles: ["client", "provider"],
    provider_state: null,
    auth_method: "email",
  });
  store.reset();
  store.verify({ method: "email", email: defaultEmail })?.commit("signIn", "customer");
  expect(store.session(defaultLocale).roles).toEqual(["client"]);
});

it("isolates additions by scenario, preserves the key on retry, resets all additions", () => {
  const store = createMockStore();
  const draft = {
    request_key: crypto.randomUUID(),
    country: defaultLocale.country,
    message: "Проверка",
    city: "Budva",
    category: "home",
  };
  store.update({ profile: "customer" });
  const id = store.create(draft);
  expect(store.create(draft)).toBe(id);
  expect(store.create({ ...draft, city: "Bar" })).toBeNull();
  expect(store.requests(defaultLocale.country)[0]?.id).toBe(id);
  store.update({ profile: "provider" });
  expect(store.requests(defaultLocale.country).some((r) => r.id === id)).toBe(false);
  store.update({ profile: "customer" });
  expect(store.requests(defaultLocale.country)[0]?.id).toBe(id);
  store.reset();
  expect(store.requests(defaultLocale.country)).toEqual([]);
});
it.each(["guest", "company", "admin"] as const)("blocks personal requests for %s", (profile) => {
  const store = createMockStore();
  store.update({ profile });
  expect(
    store.create({
      request_key: crypto.randomUUID(),
      country: defaultLocale.country,
      message: "Тест",
      city: "Bar",
      category: "home",
    }),
  ).toBeNull();
  expect(store.requests(defaultLocale.country)).toEqual([]);
  expect(store.session(defaultLocale).client).toBe(false);
  store.update({ profile: "guest" });
  store.verify({ method: "telegram" })?.commit("signIn", "customer");
  expect(store.requests(defaultLocale.country).some((r) => r.message === "Тест")).toBe(false);
  store.update({ profile: "guest" });
  expect(store.get().method).toBeUndefined();
});

it("distinguishes browser access from signed-in roles", () => {
  expect(sessionFor("guest", defaultLocale)).toMatchObject({
    authenticated: false,
    client: false,
    roles: [],
    destinations: {},
  });
  expect(sessionFor("pending", { country: "montenegro", lang: "ru" }).provider_state).toBe(
    "pending",
  );
  expect(sessionFor("provider", { country: "montenegro", lang: "me" }).destinations).toEqual({
    client: "/montenegro/me/account",
    provider: "/montenegro/me/provider",
  });
  expect(sessionFor("admin", { country: "montenegro", lang: "en" }).destinations.admin).toBe(
    "/montenegro/en/_office",
  );
});

it("keeps the picker preset separate from the current, saved and guest Telegram accounts", () => {
  const store = createMockStore();
  const other = { method: "telegram", account: "new" } as const;
  store.update({ profile: "provider" });
  const current = store.session(defaultLocale);
  const history = store.telegramAccounts();
  expect(store.verify(other)?.known).toBe(false);
  store.update({ otherTelegram: "registered" });
  expect(store.session(defaultLocale)).toEqual(current);
  expect(store.telegramAccounts()).toEqual(history);
  const known = store.verify(other);
  expect(known?.known).toBe(true);
  expect(known?.commit("signIn", "customer")).toBe(true);
  expect(store.session(defaultLocale).display_name).toBe("Severus Snape");
  store.update({ otherTelegram: "unregistered" });
  expect(store.verify(other)?.known).toBe(false);
  expect(store.verify({ method: "telegram", account: "provider" })?.known).toBe(true);
  store.update({ profile: "guest", otherTelegram: "registered" });
  store.setLoginProfile("newTelegram");
  expect(store.verify({ method: "telegram" })?.known).toBe(false);
  store.reset();
  expect(store.get().otherTelegram).toBe("unregistered");
});

it("remembers seeded and new Telegram identities and keeps their requests and roles separate", () => {
  const store = createMockStore();
  const add = { method: "telegram", account: "new" } as const;
  expect(store.verify(add)?.commit("register", "customer") ?? false).toBe(false);
  expect(store.telegramAccounts().map((account) => account.name)).toEqual([
    "Harry Potter",
    "Albus Dumbledore",
    "Lord Voldemort",
  ]);
  store.verify({ method: "telegram" })?.commit("register", "provider");
  const revision = store.get().revision;
  const id = store.create({
    request_key: crypto.randomUUID(),
    country: defaultLocale.country,
    message: "Тест",
    city: "Bar",
    category: "home",
  });
  expect(
    store.verify({ method: "telegram", account: "customer" })?.commit("signIn", "customer") ??
      false,
  ).toBe(false);
  expect(
    store.verify({ method: "telegram", account: "pending" })?.commit("signIn", "customer") ?? false,
  ).toBe(false);
  expect(
    store.verify({ method: "telegram", account: "provider" })?.commit("signIn", "customer") ??
      false,
  ).toBe(true);
  expect(store.verify(add, revision)?.commit("register", "customer") ?? false).toBe(false);
  expect(store.requests(defaultLocale.country).some((request) => request.id === id)).toBe(false);
  expect(store.verify(add)?.commit("register", "customer") ?? false).toBe(true);
  expect(store.session(defaultLocale).display_name).toBe("Severus Snape");
  expect(store.get().profile).toBe("customer");
  expect(store.requests(defaultLocale.country)).toEqual([]);
  expect(store.telegramAccounts().map((account) => account.id)).toEqual([
    "customer",
    "provider",
    "suspended",
    "tg:1",
  ]);
  expect(
    store.verify({ method: "telegram", account: "customer" })?.commit("signIn", "customer") ??
      false,
  ).toBe(true);
  expect(store.get().profile).toBe("incomplete");
  expect(store.requests(defaultLocale.country)[0]?.id).toBe(id);
  expect(store.telegramAccounts().filter((account) => account.current)).toEqual([
    { id: "customer", name: "Harry Potter", current: true },
  ]);
  store.reset();
  expect(store.telegramAccounts().map((account) => account.name)).toEqual([
    "Harry Potter",
    "Albus Dumbledore",
    "Lord Voldemort",
  ]);
});

it("keeps the suspended Telegram identity unique across preset selection and reset", () => {
  const store = createMockStore();
  store.verify({ method: "telegram" })?.commit("signIn", "customer");
  expect(
    store.verify({ method: "telegram", account: "suspended" })?.commit("signIn", "customer") ??
      false,
  ).toBe(true);
  expect(store.session(defaultLocale)).toMatchObject({
    display_name: "Lord Voldemort",
    provider_state: "suspended",
  });
  store.update({ profile: "suspended" });
  expect(store.telegramAccounts().filter(({ id }) => id === "suspended")).toHaveLength(1);
  store.update({ profile: "pending" });
  store.verify({ method: "telegram", account: "new" })?.commit("register", "customer");
  expect(store.session(defaultLocale).display_name).toBe("Severus Snape");
  store.reset();
  store.verify({ method: "telegram" })?.commit("signIn", "customer");
  store.verify({ method: "telegram", account: "new" })?.commit("register", "customer");
  expect(store.session(defaultLocale).display_name).toBe("Severus Snape");
});

it("applies a preset only to a guest signing in and preserves independent account switching", () => {
  const store = createMockStore();
  store.setLoginProfile("pending");
  store.verify({ method: "telegram" })?.commit("signIn", "customer");
  const original = store.session(defaultLocale);
  expect(original.provider_state).toBe("pending");
  store.setLoginProfile("customer");
  expect(store.session(defaultLocale)).toEqual(original);
  store.verify({ method: "telegram", account: "provider" })?.commit("signIn", "customer");
  expect(store.session(defaultLocale).provider_state).toBe("approved");
  store.verify({ method: "telegram", account: "customer" })?.commit("signIn", "customer");
  expect(store.session(defaultLocale).provider_state).toBe("pending");
  store.update({ profile: "guest" });
  store.setLoginProfile("auto");
  store.verify({ method: "email", email: defaultEmail })?.commit("signIn", "customer");
  expect(store.session(defaultLocale).provider_state).toBe("pending");
});

it("keeps email identities separate from the last Telegram login", () => {
  const store = createMockStore();
  store.update({ profile: "provider" });
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: " A@example.com " })?.commit("register", "provider");
  expect(
    store.verify({ method: "telegram", account: "new" })?.commit("register", "customer") ?? false,
  ).toBe(false);
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: "b@example.com" })?.commit("register", "customer");
  expect(store.get().profile).toBe("customer");
  store.update({ profile: "guest" });
  store.verify({ method: "email", email: "a@example.com" })?.commit("signIn", "customer");
  expect(store.get().profile).toBe("incomplete");
  store.update({ profile: "guest" });
  store.verify({ method: "telegram" })?.commit("signIn", "customer");
  expect(store.session(defaultLocale).display_name).toBe("Albus Dumbledore");
  expect(store.telegramAccounts()).toHaveLength(3);
});
