import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { StatusIndicator } from "@/shared/ui";

it("keeps the status text accessible when its tone and styles change", () => {
  const classes = { root: "wrapper", light: "lamp", warning: "waiting", success: "done" };
  const view = render(
    <StatusIndicator classNames={classes} tone="warning">
      Pending
    </StatusIndicator>,
  );
  const status = view.getByText("Pending");
  const lamp = status.querySelector('[aria-hidden="true"]');
  expect(status.classList.contains("wrapper")).toBe(true);
  expect(lamp?.classList.contains("lamp")).toBe(true);
  expect(lamp?.classList.contains("waiting")).toBe(true);
  view.rerender(
    <StatusIndicator classNames={classes} tone="success">
      Ready
    </StatusIndicator>,
  );
  expect(view.getByText("Ready")).toBe(status);
  expect(status.firstElementChild).toBe(lamp);
  expect(lamp?.classList.contains("waiting")).toBe(false);
  expect(lamp?.classList.contains("done")).toBe(true);
  view.unmount();
});
