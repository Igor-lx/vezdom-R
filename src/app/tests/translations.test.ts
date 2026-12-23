import { expect, it } from "vitest";
import ru from "@/shared/i18n/ru.json";
import en from "@/shared/i18n/en.json";
import me from "@/shared/i18n/me.json";
import devRu from "@/dev/i18n/ru.json";
import devEn from "@/dev/i18n/en.json";
import devMe from "@/dev/i18n/me.json";

function signature(dictionary: Record<string, unknown>): unknown {
  return Object.fromEntries(
    Object.entries(dictionary).map(([key, value]) => {
      if (typeof value === "string") {
        expect(value.trim()).not.toBe("");
        return [key, (value.match(/{{[^}]+}}|<\/?\w+>/g) ?? []).sort()];
      }
      return [key, signature(value as Record<string, unknown>)];
    }),
  );
}

it("keeps application and development translations, placeholders and inline tags in sync", () => {
  for (const [original, ...others] of [
    [ru, en, me],
    [devRu, devEn, devMe],
  ] as const) {
    for (const translated of others) expect(signature(translated)).toEqual(signature(original));
  }
});
