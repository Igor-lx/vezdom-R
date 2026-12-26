import { initial, examples, isPersonal, sessionFor } from "./data/scenarios";
import type { RegistrationIntent, RequestDraft } from "@/services/types";
import type { SiteLocale } from "@/shared/config/types";
import type { AccessMethod, RememberedAccount, Profile, ScenarioPatch } from "./data/types";
import type { StoredRequest, Listener } from "./types";

// Changing the role of the demo customer doesn't change the owner of their requests.
function requestOwner(profile: Profile) {
  return profile === "incomplete" ? "customer" : profile;
}

export function createMockStore() {
  let scenario = { ...initial };
  // Both demo verification methods identify the last selected personal account.
  let account: RememberedAccount;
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
    session(locale: SiteLocale) {
      const { profile, method } = scenario;
      const history =
        profile === "history" ||
        (profile === "guest" &&
          [...additions.values()].some((request) => request.owner === "guest"));
      return {
        ...sessionFor(profile, locale, history, method),
        session_revision: scenario.revision,
      };
    },
    update(patch: ScenarioPatch) {
      scenario = { ...scenario, ...patch };
      if (patch.profile) {
        scenario.revision++;
        delete scenario.method;
      }
      if (patch.profile && isPersonal(patch.profile)) account = patch.profile;
      notify();
    },
    signIn(method: AccessMethod, intent: RegistrationIntent = "customer") {
      if (scenario.profile !== "guest" && scenario.profile !== "history") return;
      account ??= "customer";
      if (intent === "provider" && account === "customer") account = "incomplete";
      for (const request of additions.values()) {
        if (request.owner === scenario.profile) request.owner = requestOwner(account);
      }
      scenario = { ...scenario, revision: scenario.revision + 1, profile: account, method };
      notify();
    },
    reset() {
      additions.clear();
      account = undefined;
      scenario = { ...initial, revision: scenario.revision + 1 };
      notify();
    },
    create(data: RequestDraft) {
      const previous = additions.get(data.request_key);
      if (previous)
        return previous.owner === requestOwner(scenario.profile) &&
          JSON.stringify(previous.data) === JSON.stringify(data)
          ? previous.id
          : null;
      const id = "LOCAL-" + (additions.size + 1);
      additions.set(data.request_key, { owner: requestOwner(scenario.profile), data, id });
      return id;
    },
    requests() {
      const extra = [...additions.values()]
        .filter((r) => r.owner === requestOwner(scenario.profile))
        .reverse()
        .map(({ data, id }) => ({
          id,
          category: data.category,
          city: data.city,
          message: data.message,
          status: "received",
        }));
      const seeded = scenario.profile === "guest" ? [] : examples;
      return [...extra, ...seeded];
    },
  };
}
export const store = createMockStore();
