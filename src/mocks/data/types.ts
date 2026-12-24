import type { profiles, responseModes } from "./scenarios";
import type { SessionResponse } from "@/services/types";
export type AccessMethod = NonNullable<SessionResponse["auth_method"]>;
export type Profile = (typeof profiles)[number];
export type Scenario = {
  profile: Profile;
  mode: (typeof responseModes)[number];
  delay: number;
  method?: AccessMethod;
};
export type ScenarioPatch = Partial<Scenario>;
export type ProfileNames = Record<Profile, string>;
export type Destinations = Record<string, string>;
