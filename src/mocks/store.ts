import {
  defaultEmail,
  initial,
  requestExamples,
  isPersonal,
  names,
  profiles,
  scenarioMethod,
  sessionFor,
} from "./data/scenarios";
import type { RequestDraft, VerificationResult } from "@/services/types";
import type { Country, SiteLocale } from "@/shared/config/types";
import { createTelegramHistory } from "./telegramHistory";
import type { DemoLogin, LoginProfile, PersonalProfile, ScenarioPatch } from "./data/types";
import type { StoredRequest, Listener } from "./types";

function withProviderRole(profile: PersonalProfile): PersonalProfile {
  return profile === "customer" ? "incomplete" : profile;
}

const verificationLifetimeMs = 10 * 60_000;

export function createMockStore() {
  let scenario = { ...initial };
  // A login preset is independent of the current identity and in-flight API requests.
  let loginProfile: LoginProfile = "auto";
  // Only the default mailbox and the first Telegram identity are linked in this demo.
  const telegram = createTelegramHistory();
  let displayName = "";
  let owner: string = initial.profile;

  const savedProfiles = new Map<string, PersonalProfile>();
  // Keep emails and Telegram identifiers out of browser query keys.
  const scopes = new Map<string, string>();
  function dataScope() {
    const scope = scopes.get(owner) ?? crypto.randomUUID();
    scopes.set(owner, scope);
    return scope;
  }
  const additions = new Map<string, StoredRequest>();
  const listeners = new Set<Listener>();
  const notify = () => listeners.forEach((listener) => listener());
  function changeProfile(profile: PersonalProfile) {
    const method = scenario.method ?? scenarioMethod(scenario.profile);
    savedProfiles.set(owner, profile);
    scenario = { ...scenario, profile, method, revision: scenario.revision + 1 };
    notify();
  }
  return {
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: () => scenario,
    getLoginProfile: () => loginProfile,
    setLoginProfile(profile: LoginProfile) {
      if (profile === loginProfile) return;
      loginProfile = profile;
      notify();
    },
    telegramAccounts: telegram.accounts,
    session(locale: SiteLocale) {
      const { profile, method } = scenario;
      const response = sessionFor(profile, locale, method);
      return {
        ...response,
        data_scope: dataScope(),
        display_name: displayName || response.display_name,
        session_revision: scenario.revision,
      };
    },
    update(patch: ScenarioPatch) {
      scenario = { ...scenario, ...patch };
      if (patch.profile) {
        scenario.revision++;
        delete scenario.method;
        owner = patch.profile;
        displayName = "";
        if (isPersonal(patch.profile)) {
          if (scenarioMethod(patch.profile) === "telegram") {
            owner = telegram.rememberProfile(patch.profile).id;
          }
          savedProfiles.set(owner, patch.profile);
        }
      }
      notify();
    },
    // Called only after the email code or the Telegram identity has been confirmed.
    // Looking up a candidate must not update the current session or Telegram history.
    verify(login: DemoLogin, revision = scenario.revision): VerificationResult {
      if (revision !== scenario.revision) return null;
      const guest = scenario.profile === "guest";
      const switching = login.method === "telegram" && login.account !== undefined;
      if (switching) {
        if (!isPersonal(scenario.profile)) return null;
        if ((scenario.method ?? scenarioMethod(scenario.profile)) !== "telegram") return null;
      } else if (!guest) return null;

      const preset = loginProfile;
      const freshTelegram = login.method === "telegram" && guest && preset === "newTelegram";
      const choice =
        login.method === "telegram" ? (freshTelegram ? "new" : login.account) : undefined;
      const account = login.method === "telegram" ? telegram.resolve(choice) : undefined;
      const email = login.method === "email" ? login.email.trim().toLowerCase() : "";
      if (!account && !email.includes("@")) return null;
      const primary = email === defaultEmail;
      const nextOwner = account?.id ?? (primary ? "customer" : email);
      const label = account?.name ?? (primary ? names.customer : email);
      // A Telegram identity outside the picker may already have a VEZDOM account.
      const needsRegistration =
        freshTelegram ||
        (switching && choice === "new" && scenario.otherTelegram === "unregistered");
      const existing =
        savedProfiles.get(nextOwner) ??
        (needsRegistration ? undefined : account?.profile) ??
        (primary ? "customer" : undefined);
      const expiresAt = Date.now() + verificationLifetimeMs;
      return {
        method: login.method,
        label,
        known: existing !== undefined,
        commit(operation, intent) {
          if (revision !== scenario.revision || Date.now() >= expiresAt) return false;
          if (!existing && operation !== "register") return false;
          let profile = existing ?? "customer";
          if (guest && preset !== "auto" && preset !== "newTelegram") profile = preset;
          if (operation === "register" && intent === "provider")
            profile = withProviderRole(profile);
          if (account) {
            telegram.commit(account);
            if (freshTelegram) loginProfile = "auto";
          }
          displayName = label;
          owner = nextOwner;
          savedProfiles.set(owner, profile);
          scenario = {
            ...scenario,
            revision: scenario.revision + 1,
            profile,
            method: login.method,
          };
          notify();
          return true;
        },
      };
    },
    becomeProvider(revision: number) {
      if (scenario.revision !== revision || !isPersonal(scenario.profile)) return false;
      const profile = withProviderRole(scenario.profile);
      if (profile !== scenario.profile) changeProfile(profile);
      return true;
    },
    submitProviderProfile(revision: number) {
      const { profile } = scenario;
      if (
        scenario.revision !== revision ||
        (profile !== "incomplete" && profile !== "pending" && profile !== "provider")
      )
        return false;
      changeProfile("pending");
      return true;
    },
    reset() {
      additions.clear();
      savedProfiles.clear();
      scopes.clear();
      telegram.reset();
      loginProfile = "auto";
      displayName = "";
      owner = initial.profile;
      scenario = { ...initial, revision: scenario.revision + 1 };
      notify();
    },
    create(data: RequestDraft) {
      if (!isPersonal(scenario.profile)) return null;
      const previous = additions.get(data.request_key);
      if (previous)
        return previous.owner === owner && JSON.stringify(previous.data) === JSON.stringify(data)
          ? previous.id
          : null;
      const id = "LOCAL-" + (additions.size + 1);
      additions.set(data.request_key, { owner, data, id });
      return id;
    },
    requests(country: Country) {
      if (!isPersonal(scenario.profile)) return [];
      const extra = [...additions.values()]
        .filter((r) => r.owner === owner && r.data.country === country)
        .reverse()
        .map(({ data, id }) => ({
          id,
          category: data.category,
          city: data.city,
          message: data.message,
          status: "received",
        }));
      const seeded = profiles.some((profile) => profile === owner);
      return seeded ? [...extra, ...requestExamples[country]] : extra;
    },
  };
}
export const store = createMockStore();
