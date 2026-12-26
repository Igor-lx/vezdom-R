import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Dropdown, Input, Select } from "../index";
afterEach(cleanup);
it("keeps built-in styles and blocks repeated clicks while busy", async () => {
  const onClick = vi.fn();
  render(
    <Button loading onClick={onClick} classNames={{ root: "extra" }}>
      Save
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Save" });
  expect(button.classList.contains("extra")).toBe(true);
  expect(button.classList.length).toBeGreaterThan(1);
  expect(button.getAttribute("aria-busy")).toBe("true");
  await userEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});
it("labels and describes controls without invoking onChange on disable", () => {
  const onChange = vi.fn();
  render(
    <>
      <Input label="Name" value="V" disabled error="Required" onChange={onChange} />
      <Select disabled label="Role" value="client" onChange={onChange}>
        <option value="client">Client</option>
      </Select>
    </>,
  );
  const input = screen.getByLabelText("Name");
  expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe(
    "Required",
  );
  expect((screen.getByLabelText("Role") as HTMLSelectElement).value).toBe("client");
  expect(onChange).not.toHaveBeenCalled();
});
it("returns focus to the dropdown trigger on Escape", async () => {
  const user = userEvent.setup();
  render(
    <Dropdown label="Open">
      <button>Action</button>
    </Dropdown>,
  );
  const trigger = screen.getByRole("button", { name: "Open" });
  await user.click(trigger);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByText("Action"));
  // Cancel the native Escape action so a containing <dialog> stays open.
  expect(fireEvent.keyDown(screen.getByText("Action"), { key: "Escape" })).toBe(false);
  expect(document.activeElement).toBe(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});
