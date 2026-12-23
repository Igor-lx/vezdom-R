import { initial, examples } from "./data/scenarios";
import type { RequestDraft } from "@/services/types";
import type { ScenarioPatch } from "./data/types";
import type { StoredRequest, Listener } from "./types";

export function createMockStore() {
  let scenario = { ...initial };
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
    update(patch: ScenarioPatch) {
      scenario = { ...scenario, ...patch };
      notify();
    },
    reset() {
      additions.clear();
      scenario = { ...initial };
      notify();
    },
    create(data: RequestDraft) {
      const previous = additions.get(data.request_key);
      if (previous)
        return previous.owner === scenario.profile &&
          JSON.stringify(previous.data) === JSON.stringify(data)
          ? previous.id
          : null;
      const id = "LOCAL-" + (additions.size + 1);
      additions.set(data.request_key, { owner: scenario.profile, data, id });
      return id;
    },
    requests() {
      const extra = [...additions.values()]
        .filter((r) => r.owner === scenario.profile)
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
