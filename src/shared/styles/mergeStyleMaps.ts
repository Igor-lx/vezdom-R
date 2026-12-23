// Keep built-in classes when adding per-part overrides.
type StyleMap = Record<string, string>;

export function mergeStyleMaps<T extends StyleMap>(...maps: (Partial<T> | null | undefined)[]): T {
  const result: StyleMap = {};

  for (const map of maps) {
    if (!map) continue;
    for (const key of Object.keys(map)) {
      const value = map[key];
      if (!value) continue;
      result[key] = result[key] ? `${result[key]} ${value}` : value;
    }
  }

  return result as T;
}
