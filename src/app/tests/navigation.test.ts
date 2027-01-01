import { expect, it } from "vitest";
import { matchRoutes } from "react-router-dom";
import { appRoutes } from "../router/routes";
import { resolvePageContext } from "@/shared/navigation/pageContext";
import { isPageAnchor, pageAnchors } from "@/shared/navigation/anchors";
import { primaryAction } from "@/components/Header/model/navigation";
import { profiles, sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import { selectPersonalCabinets } from "@/features/session/model";
import { canAccess, mapSession } from "@/entities/session";

function page(path: string) {
  const matches = matchRoutes(appRoutes, "/montenegro/ru" + path) ?? [];
  return resolvePageContext(
    matches.map(({ route, params }) => ({ id: route.id ?? "", handle: route.handle, params })),
  );
}

it.each([
  ["", "forCustomers", "forCustomers", "public"],
  ["/partners", "forProviders", "forProviders", "public"],
  ["/provider", "provider", "forProviders", "provider"],
  ["/provider/profile", "profile", "forProviders", "profile"],
  ["/provider/support", "providerSupport", "forProviders", "public"],
  ["/provider/about", "providerAboutCompany", "forProviders", "public"],
  ["/provider/terms", "providerTermsOfUse", "forProviders", "public"],
  ["/provider/privacy", "providerPrivacy", "forProviders", "public"],
  ["/provider/safety", "providerSafety", "forProviders", "public"],
  ["/car-rental/company", "company", "forProviders", "company"],
  ["/account", "account", "forCustomers", "account"],
  ["/account/request", "accountRequest", "forCustomers", "account"],
  ["/_office", "office", "forCustomers", "manager"],
  ["/_office/customers", "customers", "forCustomers", "manager"],
  ["/_office/rentals", "officeRentals", "forCustomers", "manager"],
  ["/_office/sign-in", "officeLogin", "forCustomers", "public"],
  ["/privacy", "privacy", "forCustomers", "public"],
  ["/terms", "termsOfUse", "forCustomers", "public"],
  ["/safety", "safety", "forCustomers", "public"],
  ["/support", "support", "forCustomers", "public"],
  ["/about", "aboutCompany", "forCustomers", "public"],
])("resolves home and access from the real route tree for %s", (path, id, home, access) => {
  const current = page(path);
  expect(current).toMatchObject({ id, home, access });
});

it("keeps the request list inside the account without a standalone route", () => {
  expect(page("/requests").id).toBeNull();
});

it("chooses page anchors independently of the inherited section", () => {
  expect(pageAnchors("forCustomers").map(({ to }) => to)).toEqual([
    "#how",
    "#services",
    "#about",
    "#questions",
  ]);
  expect(pageAnchors("forProviders").map(({ to }) => to)).toEqual(["#how", "#about", "#questions"]);
  expect(isPageAnchor("forProviders", "#join")).toBe(true);
  expect(isPageAnchor("forCustomers", "#join")).toBe(false);
  expect(isPageAnchor("forProviders", "#services")).toBe(false);
  expect(isPageAnchor("forCustomers", "#request")).toBe(true);
  expect(isPageAnchor("account", "#request")).toBe(false);
  expect(isPageAnchor("forProviders", "#request")).toBe(false);
  for (const path of ["/privacy", "/account", "/provider", "/partners/example", "/missing"]) {
    expect(pageAnchors(page(path).id)).toEqual([]);
  }
});

it.each(profiles)("offers personal navigation according to the roles of %s", (profile) => {
  const session = mapSession(sessionFor(profile, defaultLocale));
  const both = ["incomplete", "pending", "provider", "suspended"].includes(profile);
  const cabinets = selectPersonalCabinets(session);
  if (both)
    expect(cabinets).toEqual({
      customer: "account.customer",
      provider: {
        label: "account.provider",
        page: profile === "incomplete" ? "profile" : "provider",
      },
    });
  else if (profile === "customer")
    expect(cabinets).toEqual({ customer: "account", provider: null });
  else expect(cabinets).toBeNull();
});

it.each(profiles)("only admits permitted accounts to the profile editor for %s", (profile) => {
  const session = mapSession(sessionFor(profile, defaultLocale));
  const editor = page("/provider/profile");
  expect(canAccess(session, editor.access)).toBe(
    ["incomplete", "pending", "provider"].includes(profile),
  );
});

it.each(profiles)("computes the primary action for %s without changing the showcase", (profile) => {
  const session = mapSession(sessionFor(profile, defaultLocale));
  const guest = profile === "guest";
  const request = guest
    ? { kind: "request.submit", requiresLogin: true }
    : ["company", "admin"].includes(profile)
      ? null
      : { kind: "request.submit", target: "accountRequest" };
  expect(primaryAction(page("").id, session)).toEqual(request);
  const canJoin = ["guest", "customer"].includes(profile);
  expect(primaryAction(page("/partners").id, session)).toEqual(
    canJoin ? { kind: "provider.become" } : null,
  );
});

it.each([
  ["provider", "profile.approved", "success"],
  ["pending", "profile.pending", "warning"],
  ["suspended", "profile.suspended", "error"],
] as const)("shows the profile status corresponding to %s", (profile, label, tone) => {
  const session = mapSession(sessionFor(profile, defaultLocale));
  const action = primaryAction(page("/provider").id, session);
  const control =
    profile === "suspended"
      ? { kind: "support.contact" }
      : { kind: "provider.profile.edit", target: "profile" };
  expect(action).toEqual({ ...control, label, tone });
  expect(primaryAction("profile", session)).toBe(profile === "suspended" ? null : action);
  expect(primaryAction("provider", { ...session, displayName: "Updated" })).toBe(action);
});

it("opens a dedicated request page from the cabinet and hides the action there", () => {
  expect(primaryAction(page("/account").id)).toEqual({
    kind: "request.submit",
    target: "accountRequest",
  });
  expect(primaryAction(page("/account/request").id)).toBeNull();
});

it("shows incomplete status only in the editor until the first submission", () => {
  expect(primaryAction("profile", mapSession(sessionFor("incomplete", defaultLocale)))).toEqual({
    kind: "provider.profile.edit",
    target: "profile",
    label: "profile.incomplete",
    tone: "error",
  });
  expect(primaryAction("provider")).toBeNull();
  for (const profile of ["guest", "incomplete", "customer"] as const) {
    expect(primaryAction("provider", mapSession(sessionFor(profile, defaultLocale)))).toBeNull();
  }
  expect(primaryAction(page("/provider/profile").id)).toBeNull();
  expect(primaryAction(null)).toBeNull();
});

it("hides role-specific actions until the session resolves and handles a missing service", () => {
  expect(primaryAction("forProviders")).toBeNull();
  const known = page("/services/home-repair");
  expect(primaryAction(known.id, undefined, known.service)).toEqual({
    kind: "request.submit",
    category: "home",
  });
  const missing = page("/services/missing");
  expect(missing.id).toBeNull();
  expect(primaryAction(missing.id, undefined, missing.service)).toBeNull();
});
