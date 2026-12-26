import { names, newTelegramName } from "./data/scenarios";
import type {
  LastTelegram,
  PersonalProfile,
  TelegramChoice,
  TelegramId,
  TelegramIdentity,
} from "./data/types";

function identity(profile: PersonalProfile): TelegramIdentity {
  return { id: profile === "incomplete" ? "customer" : profile, name: names[profile], profile };
}

// Seed two previously authorized identities so the demo can show switching immediately.
export function createTelegramHistory() {
  const known = new Map<TelegramId, TelegramIdentity>();
  const initial = identity("customer");
  const second = identity("provider");
  let last: LastTelegram;

  function reset() {
    known.clear();
    known.set(initial.id, initial);
    known.set(second.id, second);
    last = undefined;
  }
  reset();
  function remember(account: TelegramIdentity) {
    known.set(account.id, account);
    last = account;
    return account;
  }
  function next(): TelegramIdentity {
    const number = known.size + 1;
    return { id: `tg:${number}`, name: newTelegramName(number), profile: "customer" };
  }
  return {
    accounts: () =>
      Array.from(known.values(), ({ id, name }) => ({ id, name, current: id === last?.id })),
    rememberProfile: (profile: PersonalProfile) => remember(identity(profile)),
    signIn(choice?: TelegramChoice) {
      if (!choice) return last ?? remember(initial);
      if (choice === "new") return remember(next());
      const account = known.get(choice);
      if (account && account !== last) return remember(account);
    },
    reset,
  };
}
