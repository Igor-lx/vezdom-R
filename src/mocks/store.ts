import {
  defaultEmail,
  initial,
  examples,
  isPersonal,
  names,
  profiles,
  scenarioMethod,
  sessionFor,
} from "./data/scenarios";
import type { RegistrationIntent, RequestDraft } from "@/services/types";
import type { SiteLocale } from "@/shared/config/types";
import { createTelegramHistory } from "./telegramHistory";
import type { DemoLogin, LoginProfile, PersonalProfile, ScenarioPatch } from "./data/types";
import type { StoredRequest, Listener } from "./types";

function withProviderRole(profile: PersonalProfile): PersonalProfile {
  return profile === "customer" ? "incomplete" : profile;
}

export function createMockStore() {
  let scenario = { ...initial };
  // A login preset is independent of the current identity and in-flight API requests.
  let loginProfile: LoginProfile = "auto";
  // Only the default mailbox and the first Telegram identity are linked in this demo.
  const telegram = createTelegramHistory();
  let displayName = "";
  let owner: string = initial.profile;

  const savedProfiles = new Map<string, PersonalProfile>();
  const additions = new Map<string, StoredRequest>();
  const listeners = new Set<Listener>();
  const notify = () => listeners.forEach((listener) => listener());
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
      const history =
        profile === "history" ||
        (profile === "guest" &&
          [...additions.values()].some((request) => request.owner === "guest"));
      const response = sessionFor(profile, locale, history, method);
      return {
        ...response,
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
    signIn(
      login: DemoLogin,
      intent: RegistrationIntent = "customer",
      revision = scenario.revision,
    ) {
      if (revision !== scenario.revision) return false;
      const guest = scenario.profile === "guest" || scenario.profile === "history";
      const switching = login.method === "telegram" && login.account !== undefined;
      if (switching) {
        if (!isPersonal(scenario.profile)) return false;
        if ((scenario.method ?? scenarioMethod(scenario.profile)) !== "telegram") return false;
      } else if (!guest) return false;

      let nextOwner: string;
      let profile: PersonalProfile;
      if (login.method === "telegram") {
        const account = telegram.signIn(login.account);
        if (!account) return false;
        nextOwner = account.id;
        displayName = account.name;
        profile = savedProfiles.get(nextOwner) ?? account.profile;
      } else {
        const email = login.email.trim().toLowerCase();
        if (!email.includes("@")) return false;
        nextOwner = email === defaultEmail ? "customer" : email;
        displayName = email === defaultEmail ? names.customer : email;
        profile = savedProfiles.get(nextOwner) ?? "customer";
      }
      if (guest) {
        // Start each explicit sign-in with the chosen roles, then apply registration intent.
        // Switching Telegram accounts always restores that account's own permissions.
        if (loginProfile !== "auto") profile = loginProfile;
        if (intent === "provider") profile = withProviderRole(profile);
        for (const request of additions.values()) {
          if (request.owner === owner) request.owner = nextOwner;
        }
      }
      owner = nextOwner;
      savedProfiles.set(owner, profile);
      scenario = { ...scenario, revision: scenario.revision + 1, profile, method: login.method };
      notify();
      return true;
    },
    becomeProvider(revision: number) {
      if (scenario.revision !== revision || !isPersonal(scenario.profile)) return false;
      const profile = withProviderRole(scenario.profile);
      if (profile !== scenario.profile) {
        const method = scenario.method ?? scenarioMethod(scenario.profile);
        savedProfiles.set(owner, profile);
        scenario = { ...scenario, profile, method, revision: revision + 1 };
        notify();
      }
      return true;
    },
    reset() {
      additions.clear();
      savedProfiles.clear();
      telegram.reset();
      loginProfile = "auto";
      displayName = "";
      owner = initial.profile;
      scenario = { ...initial, revision: scenario.revision + 1 };
      notify();
    },
    create(data: RequestDraft) {
      const previous = additions.get(data.request_key);
      if (previous)
        return previous.owner === owner && JSON.stringify(previous.data) === JSON.stringify(data)
          ? previous.id
          : null;
      const id = "LOCAL-" + (additions.size + 1);
      additions.set(data.request_key, { owner, data, id });
      return id;
    },
    requests() {
      const extra = [...additions.values()]
        .filter((r) => r.owner === owner)
        .reverse()
        .map(({ data, id }) => ({
          id,
          category: data.category,
          city: data.city,
          message: data.message,
          status: "received",
        }));
      const seeded = owner !== "guest" && profiles.some((profile) => profile === owner);
      return seeded ? [...extra, ...examples] : extra;
    },
  };
}
export const store = createMockStore();
