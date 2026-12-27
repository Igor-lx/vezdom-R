import { useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { changeIdentity, dataKey, dataKeys, identityLocale } from "@/services/sessionCache";
import { store } from "./store";
import { sessionSchema } from "@/services/contracts";
import type { RegistrationIntent } from "@/services/types";
import type { SiteLocale } from "@/shared/config/types";
import type { DemoLogin, ScenarioPatch } from "./data/types";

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
    if (patch && !patch.profile) {
      void cache.resetQueries({ queryKey: dataKey });
    } else {
      void changeIdentity(cache);
      if (!patch) void cache.resetQueries({ queryKey: dataKeys.companies });
    }
  }
  return { scenario, change };
}

export function useDemoSignIn() {
  const cache = useQueryClient();
  return function signIn(
    login: DemoLogin,
    intent: RegistrationIntent,
    locale: SiteLocale,
    revision: number,
  ) {
    if (!store.signIn(login, intent, revision)) return null;
    const market = identityLocale(locale);
    const confirmed = sessionSchema.parse(store.session(market));
    void changeIdentity(cache, { locale: market, session: confirmed });
    return confirmed;
  };
}
