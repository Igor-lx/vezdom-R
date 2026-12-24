import type { TokenValues } from "./types";

export function formatTokens(values: TokenValues, ...names: string[]) {
  return names.map((name) => `${name} ${values[name]}`).join(" · ");
}
