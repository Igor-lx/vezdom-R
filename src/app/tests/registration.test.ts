import { expect, it } from "vitest";
import { mapSession, selectCabinets } from "@/entities/session";
import { accessDestination } from "@/features/session/model";
import { defaultEmail } from "@/mocks/data/scenarios";
import { createMockStore } from "@/mocks/store";
import { sessionSchema } from "@/services/contracts";
import { defaultLocale } from "@/shared/config/locale";

it.each([
  ["guest", "customer", "absent", null],
  ["guest", "provider", "incomplete", "profile"],
  ["customer", "customer", "absent", null],
  ["customer", "provider", "incomplete", "profile"],
  ["provider", "customer", "approved", null],
  ["provider", "provider", "approved", null],
  ["incomplete", "customer", "incomplete", null],
  ["incomplete", "provider", "incomplete", "profile"],
  ["pending", "provider", "pending", null],
  ["suspended", "provider", "suspended", null],
  ["multi", "provider", "approved", null],
] as const)(
  "resolves %s registering as %s after verification",
  (profile, intent, status, target) => {
    const store = createMockStore();
    store.update({ profile });
    const original = store.session(defaultLocale);
    store.update({ profile: "guest" });
    store.signIn({ method: "telegram" }, intent);
    const session = mapSession(sessionSchema.parse(store.session(defaultLocale)));
    expect(session.identity).toBe("account");
    if (original.authenticated) expect(session.displayName).toBe(original.display_name);
    expect(session.providerStatus).toBe(status);
    expect(selectCabinets(session)).toEqual(
      status === "absent" ? ["customer"] : ["customer", "provider"],
    );
    expect(accessDestination(intent, session)).toBe(target);
  },
);

it("never opens the profile based solely on the checkbox", () => {
  const store = createMockStore();
  expect(accessDestination("provider", mapSession(store.session(defaultLocale)))).toBeNull();
  store.signIn({ method: "email", email: defaultEmail }, "customer");
  expect(accessDestination("provider", mapSession(store.session(defaultLocale)))).toBeNull();
});
