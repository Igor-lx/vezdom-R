import type { profiles, responseModes } from "./scenarios";
export type Profile = (typeof profiles)[number];
export type Scenario = { profile: Profile; mode: (typeof responseModes)[number]; delay: number };
export type ScenarioPatch = Partial<Scenario>;
export type ProfileNames = Record<Profile, string>;
export type Destinations = Record<string, string>;
