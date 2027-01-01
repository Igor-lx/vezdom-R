import { initialTelegramProfiles, names, newTelegramName } from "./data/scenarios";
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

export function createTelegramHistory() {
  const [first, ...others] = initialTelegramProfiles;
  const initial = identity(first);
  const seeded = [initial, ...others.map(identity)];
  const known = new Map<TelegramId, TelegramIdentity>();
  let last: LastTelegram;
  let added = 0;

  function reset() {
    known.clear();
    for (const account of seeded) known.set(account.id, account);
    added = 0;
    last = undefined;
  }
  reset();
  function remember(account: TelegramIdentity) {
    known.set(account.id, account);
    last = account;
    return account;
  }
  function next(): TelegramIdentity {
    const number = added + 1;
    return { id: `tg:${number}`, name: newTelegramName(number), profile: "customer" };
  }
  return {
    accounts: () =>
      Array.from(known.values(), ({ id, name }) => ({ id, name, current: id === last?.id })),
    rememberProfile: (profile: PersonalProfile) => remember(identity(profile)),
    commit(account: TelegramIdentity) {
      if (!known.has(account.id)) added++;
      remember(account);
    },
    resolve(choice?: TelegramChoice) {
      if (!choice) return last ?? initial;
      if (choice === "new") return next();
      const account = known.get(choice);
      if (account && account !== last) return account;
    },
    reset,
  };
}
