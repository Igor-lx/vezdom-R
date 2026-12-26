import type { personalProfiles, profiles, responseModes } from "./scenarios";
import type { SessionResponse } from "@/services/types";
export type AccessMethod = NonNullable<SessionResponse["auth_method"]>;
export type Profile = (typeof profiles)[number];
export type PersonalProfile = (typeof personalProfiles)[number];
export type RememberedAccount = PersonalProfile | undefined;
export type Scenario = {
  revision: number;
  profile: Profile;
  mode: (typeof responseModes)[number];
  delay: number;
  method?: AccessMethod;
};
export type ScenarioPatch = Partial<Omit<Scenario, "method" | "revision">>;
export type ProfileNames = Record<Profile, string>;
export type Destinations = Record<string, string>;
