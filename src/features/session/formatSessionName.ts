import { SESSION_NAME_LIMIT } from "@/shared/config/tuning/layout";

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function formatSessionName(name: string) {
  if (name.length <= SESSION_NAME_LIMIT) return name;
  let count = 0;
  for (const { index } of graphemes.segment(name)) {
    if (count === SESSION_NAME_LIMIT) return name.slice(0, index).trimEnd() + "…";
    count++;
  }
  return name;
}
