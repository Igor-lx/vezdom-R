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
  ["pending", "customer", "pending", null],
  ["suspended", "customer", "suspended", null],
] as const)(
  "resolves %s registering as %s after verification",
  (profile, intent, status, target) => {
    const store = createMockStore();
    store.update({ profile });
    const original = store.session(defaultLocale);
    store.update({ profile: "guest" });
    store.verify({ method: "telegram" })?.commit("register", intent);
    const session = mapSession(sessionSchema.parse(store.session(defaultLocale)));
    expect(session.identity).toBe("account");
    if (original.authenticated) expect(session.displayName).toBe(original.display_name);
    expect(session.providerStatus).toBe(status);
    expect(selectCabinets(session)).toEqual(
      status === "absent" || status === "incomplete" ? ["customer"] : ["customer", "provider"],
    );
    expect(accessDestination(intent, session)).toBe(target);
    expect(accessDestination(intent, session, "join")).toBe(
      intent === "provider" && status !== "suspended" ? "profile" : null,
    );
    expect(accessDestination(intent, session, "request")).toBe("accountRequest");
    expect(accessDestination(intent, session, "switchAccount")).toBe("forCustomers");
  },
);

it.each([
  ["customer", "absent"],
  ["incomplete", "incomplete"],
  ["pending", "pending"],
  ["provider", "approved"],
  ["suspended", "suspended"],
] as const)(
  "signing in as %s never adds a provider role, even with join intent",
  (preset, expected) => {
    const store = createMockStore();
    const guest = store.get();
    store.setLoginProfile(preset);
    expect(store.get()).toBe(guest);
    expect(selectCabinets(mapSession(store.session(defaultLocale)))).toEqual([]);
    for (const login of [
      { method: "telegram" },
      { method: "email", email: defaultEmail },
    ] as const) {
      for (const intent of ["provider", "customer"] as const) {
        expect(store.verify(login)?.commit("signIn", intent) ?? false).toBe(true);
        const response = sessionSchema.parse(store.session(defaultLocale));
        const session = mapSession(response);
        expect(response.roles).toEqual(expected === "absent" ? ["client"] : ["client", "provider"]);
        expect(response.auth_method).toBe(login.method);
        expect(response.display_name).toBe("Harry Potter");
        expect(session.providerStatus).toBe(expected);
        expect(accessDestination(intent, session, "join")).toEqual(
          intent !== "provider" || expected === "suspended"
            ? null
            : expected === "absent"
              ? {
                  kind: "confirmProvider",
                  customer: { owner: session.dataScope, revision: session.revision },
                }
              : "profile",
        );
        store.update({ profile: "guest" });
        expect(store.getLoginProfile()).toBe(preset);
        expect(selectCabinets(mapSession(store.session(defaultLocale)))).toEqual([]);
      }
    }
    store.reset();
    expect(store.getLoginProfile()).toBe("auto");
  },
);

it("never opens the profile based solely on the checkbox", () => {
  const store = createMockStore();
  expect(accessDestination("provider", mapSession(store.session(defaultLocale)))).toBeNull();
  store.verify({ method: "email", email: defaultEmail })?.commit("signIn", "customer");
  expect(accessDestination("provider", mapSession(store.session(defaultLocale)))).toBeNull();
});
