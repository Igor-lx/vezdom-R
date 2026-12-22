import { initial, type Scenario, type Profile, examples } from "./data/scenarios";
import { z } from "zod";
export const requestSchema = z.object({
  request_key: z.uuid(),
  message: z.string().trim().min(1),
  city: z.string().trim().min(1),
  category: z.string(),
});
type Draft = z.infer<typeof requestSchema>;
export function createMockStore() {
  let scenario = { ...initial };
  const additions = new Map<string, { owner: Profile; data: Draft; id: string }>();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: () => scenario,
    update(patch: Partial<Scenario>) {
      scenario = { ...scenario, ...patch };
      notify();
    },
    reset() {
      additions.clear();
      scenario = { ...initial };
      notify();
    },
    create(data: Draft) {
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
