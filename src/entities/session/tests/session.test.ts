import { expect, it } from "vitest";
import { sessionFor, profiles } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import { sessionSchema } from "@/services/contracts";
import { mapSession } from "../api/mapSession";
import { canAccess, selectCabinets, selectLogoutScope } from "../model/selectors";

it.each(profiles)(
  "normalizes the %s scenario and checks each permission independently",
  (profile) => {
    const data = sessionSchema.parse(sessionFor(profile, defaultLocale));
    const session = mapSession(data);
    const personal = ["customer", "provider", "pending", "suspended", "multi"].includes(profile);
    const provider = ["provider", "pending", "suspended", "multi"].includes(profile);
    expect(canAccess(session, "public")).toBe(true);
    expect(canAccess(session, "customer")).toBe(personal || profile === "history");
    expect(canAccess(session, "account")).toBe(personal);
    expect(canAccess(session, "provider")).toBe(provider);
    expect(canAccess(session, "company")).toBe(profile === "company");
    expect(canAccess(session, "manager")).toBe(profile === "admin");
    expect(selectCabinets(session)).toEqual([
      ...(personal ? ["customer"] : []),
      ...(provider ? ["provider"] : []),
      ...(profile === "company" ? ["company"] : []),
      ...(profile === "admin" ? ["office"] : []),
    ]);
    expect(selectLogoutScope(session)).toBe(
      personal
        ? "personal"
        : profile === "admin"
          ? "manager"
          : profile === "company"
            ? "company"
            : null,
    );
  },
);

it("never infers identity or permissions from names, old URLs or the client flag", () => {
  const guest = mapSession({
    ...sessionFor("guest", defaultLocale),
    display_name: "Name",
    has_guest_history: undefined,
  });
  expect(selectCabinets(guest)).toEqual([]);
  expect(canAccess(guest, "customer")).toBe(false);
  const user = mapSession({
    ...sessionFor("customer", defaultLocale),
    display_name: "  ",
    destinations: { client: "/ru/requests" },
  });
  expect(user).toMatchObject({ displayName: "", identity: "account", method: "email" });
  expect(selectCabinets(user)).toEqual(["customer"]);
});

it("keeps personal, company and manager sessions independent", () => {
  const combined = sessionSchema.parse({
    ...sessionFor("suspended", defaultLocale),
    company: true,
    admin: true,
    roles: ["client", "provider", "admin", "company"],
    destinations: {
      client: "/requests",
      provider: "/provider",
      admin: "/_office",
      company: "/company",
    },
  });
  const session = mapSession(combined);
  expect(session.providerStatus).toBe("suspended");
  expect(selectCabinets(session)).toEqual(["customer", "provider", "company", "office"]);
  expect(selectLogoutScope(session)).toBe("personal");
});
