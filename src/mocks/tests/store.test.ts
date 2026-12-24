import { expect, it } from "vitest";
import { createMockStore } from "../store";
import { sessionFor } from "../data/scenarios";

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
  store.signIn("telegram");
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
  expect(sessionFor("multi", { country: "montenegro", lang: "me" }).destinations).toEqual({
    client: "/montenegro/me/requests",
    provider: "/montenegro/me/provider",
  });
  expect(sessionFor("admin", { country: "montenegro", lang: "en" }).destinations.admin).toBe(
    "/montenegro/en/_office",
  );
});
