import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { LabeledDivider } from "..";

afterEach(cleanup);

it("keeps the caption accessible and the same element when the label and styles change", () => {
  const ref = createRef<HTMLSpanElement>();
  const { rerender } = render(<LabeledDivider ref={ref}>или</LabeledDivider>);
  const divider = screen.getByText("или");
  const base = divider.className;
  expect(base).toBeTruthy();
  expect(divider.hasAttribute("aria-hidden")).toBe(false);
  expect(divider.tabIndex).toBe(-1);
  rerender(
    <LabeledDivider ref={ref} lang="en" classNames={{ root: "spaced" }}>
      or
    </LabeledDivider>,
  );
  expect(screen.getByText("or")).toBe(divider);
  expect(ref.current).toBe(divider);
  expect(divider.lang).toBe("en");
  expect(divider.classList.contains(base)).toBe(true);
  expect(divider.classList.contains("spaced")).toBe(true);
});
