import { renderHook } from "@testing-library/react";
import { expect, expectTypeOf, it } from "vitest";
import type { ClassNames } from "../types";
import { useStyleMap } from "../useStyleMap";

it("keeps the component's declared parts and a stable reference for unchanged maps", () => {
  const base: ClassNames<string> = { root: "own" };
  const overrides: ClassNames<"root"> = { root: "custom" };
  const { result, rerender, unmount } = renderHook(() => useStyleMap(base, overrides));
  expectTypeOf(result.current).toEqualTypeOf<ClassNames<"root">>();
  const previous = result.current;
  expect(previous.root).toBe("own custom");
  rerender();
  expect(result.current).toBe(previous);
  unmount();
});
