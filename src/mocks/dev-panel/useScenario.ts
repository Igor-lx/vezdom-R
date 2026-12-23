import { useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { store } from "../store";
import type { Scenario } from "../data/scenarios";

export function useScenario() {
  const scenario = useSyncExternalStore(store.subscribe, store.get);
  const cache = useQueryClient();
  function change(patch?: Partial<Scenario>) {
    if (patch) store.update(patch);
    else store.reset();
    void cache.resetQueries(patch && !patch.profile ? { queryKey: ["data"] } : {});
  }
  return { scenario, change };
}
