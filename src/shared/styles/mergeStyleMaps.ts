import type { StyleSource, StyleMap, MergedStyles } from "./types";

// Keep built-in classes when adding per-part overrides.
export function mergeStyleMaps<T extends StyleMap>(...maps: StyleSource<T>[]): MergedStyles<T> {
  const result: StyleMap = {};

  for (const map of maps) {
    if (!map) continue;
    for (const key of Object.keys(map)) {
      const value = map[key];
      if (!value) continue;
      result[key] = result[key] ? `${result[key]} ${value}` : value;
    }
  }

  return result as MergedStyles<T>;
}
