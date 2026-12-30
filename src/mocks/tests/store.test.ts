import { expect, it } from "vitest";
import { createMockStore } from "../store";
import { defaultEmail, sessionFor } from "../data/scenarios";
import { defaultLocale } from "@/shared/config/locale";

it("adds a provider role only to the same personal session and retains its identity", () => {
  const store = createMockStore();
  expect(store.becomeProvider(store.get().revision)).toBe(false);
  store.signIn({ method: "email", email: "worker@example.com" });
  const previous = store.get().revision;
  store.update({ profile: "guest" });
  store.signIn({ method: "email", email: "other@example.com" });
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
  store.signIn({ method: "email", email: "other@example.com" });
  expect(store.session(defaultLocale).provider).toBe(true);
});

it("upgrades the same account, retains requests and roles across logout and clears them on reset", () => {
  const store = createMockStore();
  const draft = {
    request_key: crypto.randomUUID(),
    message: "Тест",
    city: "Bar",
    category: "home",
  };
  const guestId = store.create(draft);
  store.signIn({ method: "email", email: defaultEmail }, "customer");
  const customerId = store.create({ ...draft, request_key: crypto.randomUUID() });
  store.update({ profile: "guest" });
  store.signIn({ method: "telegram" }, "provider");
  expect(store.create(draft)).toBe(guestId);
  expect(
    store
      .requests()
      .slice(0, 2)
      .map((request) => request.id),
  ).toEqual([customerId, guestId]);
  store.update({ profile: "guest" });
  store.signIn({ method: "email", email: defaultEmail }, "customer");
  expect(store.session(defaultLocale)).toMatchObject({
    roles: ["client", "provider"],
    provider_state: null,
    auth_method: "email",
  });
  store.reset();
  store.signIn({ method: "email", email: defaultEmail }, "customer");
  expect(store.session(defaultLocale).roles).toEqual(["client"]);
});

it("isolates additions by scenario, preserves the key on retry, resets all additions", () => {
  const store = createMockStore();
  const draft = {
    request_key: crypto.randomUUID(),
    message: "Проверка",
    city: "Budva",
    category: "home",
  };
  const id = store.create(draft);
  expect(store.create(draft)).toBe(id);
  expect(store.create({ ...draft, city: "Bar" })).toBeNull();
  expect(store.requests()).toHaveLength(1);
  store.update({ profile: "provider" });
  expect(store.requests().some((r) => r.id === id)).toBe(false);
  store.update({ profile: "guest" });
  expect(store.requests()[0]?.id).toBe(id);
  store.reset();
  expect(store.requests()).toEqual([]);
});
it("claims local guest requests only on explicit sign-in and clears the method on profile change", () => {
  const store = createMockStore();
  const id = store.create({
    request_key: crypto.randomUUID(),
    message: "Тест",
    city: "Bar",
    category: "home",
  });
  store.update({ profile: "customer" });
  expect(store.requests().some((request) => request.id === id)).toBe(false);
  store.update({ profile: "guest" });
  store.signIn({ method: "telegram" });
  expect(store.get()).toMatchObject({ profile: "customer", method: "telegram" });
  expect(store.requests()[0]?.id).toBe(id);
  store.update({ profile: "guest" });
  expect(store.get().method).toBeUndefined();
  expect(store.requests()).toEqual([]);
});

it("distinguishes browser access from signed-in roles", () => {
  expect(sessionFor("history", { country: "montenegro", lang: "en" })).toMatchObject({
    authenticated: false,
    client: true,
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

it("remembers seeded and new Telegram identities and keeps their requests and roles separate", () => {
  const store = createMockStore();
  const add = { method: "telegram", account: "new" } as const;
  expect(store.signIn(add)).toBe(false);
  expect(store.telegramAccounts().map((account) => account.name)).toEqual([
    "Darth Vaider",
    "Luke Skywalker",
    "Anakin Skywalker",
  ]);
  store.signIn({ method: "telegram" }, "provider");
  const revision = store.get().revision;
  const id = store.create({
    request_key: crypto.randomUUID(),
    message: "Тест",
    city: "Bar",
    category: "home",
  });
  expect(store.signIn({ method: "telegram", account: "customer" })).toBe(false);
  expect(store.signIn({ method: "telegram", account: "pending" })).toBe(false);
  expect(store.signIn({ method: "telegram", account: "provider" })).toBe(true);
  expect(store.signIn(add, "customer", revision)).toBe(false);
  expect(store.requests().some((request) => request.id === id)).toBe(false);
  expect(store.signIn(add)).toBe(true);
  expect(store.session(defaultLocale).display_name).toBe("Obi-Wan Kenobi");
  expect(store.get().profile).toBe("customer");
  expect(store.requests()).toEqual([]);
  expect(store.telegramAccounts().map((account) => account.id)).toEqual([
    "customer",
    "provider",
    "suspended",
    "tg:1",
  ]);
  expect(store.signIn({ method: "telegram", account: "customer" })).toBe(true);
  expect(store.get().profile).toBe("incomplete");
  expect(store.requests()[0]?.id).toBe(id);
  expect(store.telegramAccounts().filter((account) => account.current)).toEqual([
    { id: "customer", name: "Darth Vaider", current: true },
  ]);
  store.reset();
  expect(store.telegramAccounts().map((account) => account.name)).toEqual([
    "Darth Vaider",
    "Luke Skywalker",
    "Anakin Skywalker",
  ]);
});

it("keeps the suspended Telegram identity unique across preset selection and reset", () => {
  const store = createMockStore();
  store.signIn({ method: "telegram" });
  expect(store.signIn({ method: "telegram", account: "suspended" })).toBe(true);
  expect(store.session(defaultLocale)).toMatchObject({
    display_name: "Anakin Skywalker",
    provider_state: "suspended",
  });
  store.update({ profile: "suspended" });
  expect(store.telegramAccounts().filter(({ id }) => id === "suspended")).toHaveLength(1);
  store.update({ profile: "pending" });
  store.signIn({ method: "telegram", account: "new" });
  expect(store.session(defaultLocale).display_name).toBe("Obi-Wan Kenobi");
  store.reset();
  store.signIn({ method: "telegram" });
  store.signIn({ method: "telegram", account: "new" });
  expect(store.session(defaultLocale).display_name).toBe("Obi-Wan Kenobi");
});

it("applies a preset only to a guest signing in and preserves independent account switching", () => {
  const store = createMockStore();
  store.setLoginProfile("pending");
  store.signIn({ method: "telegram" });
  const original = store.session(defaultLocale);
  expect(original.provider_state).toBe("pending");
  store.setLoginProfile("customer");
  expect(store.session(defaultLocale)).toEqual(original);
  store.signIn({ method: "telegram", account: "provider" });
  expect(store.session(defaultLocale).provider_state).toBe("approved");
  store.signIn({ method: "telegram", account: "customer" });
  expect(store.session(defaultLocale).provider_state).toBe("pending");
  store.update({ profile: "guest" });
  store.setLoginProfile("auto");
  store.signIn({ method: "email", email: defaultEmail });
  expect(store.session(defaultLocale).provider_state).toBe("pending");
});

it("keeps email identities separate from the last Telegram login", () => {
  const store = createMockStore();
  store.update({ profile: "provider" });
  store.update({ profile: "guest" });
  store.signIn({ method: "email", email: " A@example.com " }, "provider");
  expect(store.signIn({ method: "telegram", account: "new" })).toBe(false);
  store.update({ profile: "guest" });
  store.signIn({ method: "email", email: "b@example.com" });
  expect(store.get().profile).toBe("customer");
  store.update({ profile: "guest" });
  store.signIn({ method: "email", email: "a@example.com" });
  expect(store.get().profile).toBe("incomplete");
  store.update({ profile: "guest" });
  store.signIn({ method: "telegram" });
  expect(store.session(defaultLocale).display_name).toBe("Luke Skywalker");
  expect(store.telegramAccounts()).toHaveLength(3);
});
