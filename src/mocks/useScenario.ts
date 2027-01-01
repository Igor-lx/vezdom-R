import { useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { changeIdentity, dataKey, dataKeys } from "@/services/sessionCache";
import { store } from "./store";
import { sessionSchema } from "@/services/contracts";
import type { SiteLocale } from "@/shared/config/types";
import type { ScenarioPatch } from "./data/types";

export function useLoginProfile() {
  const loginProfile = useSyncExternalStore(store.subscribe, store.getLoginProfile);
  return { loginProfile, setLoginProfile: store.setLoginProfile };
}

export function useScenario() {
  const scenario = useSyncExternalStore(store.subscribe, store.get);
  const cache = useQueryClient();
  function change(patch?: ScenarioPatch) {
    if (patch) store.update(patch);
    else store.reset();
    if (!patch || patch.profile) {
      void changeIdentity(cache);
      if (!patch) void cache.resetQueries({ queryKey: dataKeys.companies });
    } else if (patch.mode !== undefined || patch.delay !== undefined) {
      void cache.resetQueries({ queryKey: dataKey });
    }
  }
  return { scenario, change };
}

export function usePublishSession() {
  const cache = useQueryClient();
  return function publish(locale: SiteLocale) {
    const confirmed = sessionSchema.parse(store.session(locale));
    void changeIdentity(cache, confirmed);
    return confirmed;
  };
}
