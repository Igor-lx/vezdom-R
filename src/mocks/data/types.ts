import type {
  loginProfiles,
  otherTelegramStates,
  personalProfiles,
  profiles,
  responseModes,
} from "./scenarios";
import type { SessionResponse } from "@/services/types";
export type AccessMethod = NonNullable<SessionResponse["auth_method"]>;
export type Profile = (typeof profiles)[number];
export type PersonalProfile = (typeof personalProfiles)[number];
export type LoginProfile = (typeof loginProfiles)[number];
export type TelegramId = Exclude<PersonalProfile, "incomplete"> | `tg:${number}`;
export type TelegramChoice = TelegramId | "new";
export type TelegramIdentity = { id: TelegramId; name: string; profile: PersonalProfile };
export type LastTelegram = TelegramIdentity | undefined;
export type PendingEmailCode = { address: string; resendAt: number; expiresAt: number } | undefined;
export type TelegramAccount = Pick<TelegramIdentity, "id" | "name"> & { current: boolean };
export type DemoLogin =
  { method: "telegram"; account?: TelegramChoice } | { method: "email"; email: string };
export type Scenario = {
  revision: number;
  profile: Profile;
  otherTelegram: (typeof otherTelegramStates)[number];
  mode: (typeof responseModes)[number];
  delay: number;
  method?: AccessMethod;
};
export type ScenarioPatch = Partial<Omit<Scenario, "method" | "revision">>;
export type ProfileNames = Record<Profile, string>;
export type Destinations = Record<string, string>;
