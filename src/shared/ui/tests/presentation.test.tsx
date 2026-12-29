import { BUTTON_PRESS_ENABLED } from "@/shared/config/tuning/controls";
import type { MissingStyleContract } from "./types";
import { afterEach, expect, expectTypeOf, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  Accordion,
  Button,
  buttonStyles,
  linkStyles,
  Card,
  Checkbox,
  CheckboxGroup,
  Dialog,
  Dropdown,
  Input,
  Link,
  Radio,
  RadioGroup,
  Select,
  Separator,
  Textarea,
} from "..";

afterEach(cleanup);

it("switches decorative separators in place with custom styles", () => {
  const { container, rerender } = render(<Separator classNames={{ dot: "marker" }} />);
  const marker = container.firstElementChild!;
  expect(marker.getAttribute("aria-hidden")).toBe("true");
  expect(marker.classList.contains("marker")).toBe(true);
  rerender(<Separator variant="line" classNames={{ root: "divider", line: "rule" }} />);
  expect(container.firstElementChild).toBe(marker);
  expect(marker.classList.contains("marker")).toBe(false);
  expect(marker.classList.contains("divider")).toBe(true);
  expect(marker.classList.contains("rule")).toBe(true);
});

it("requires classNames on every public UI component", () => {
  expectTypeOf<MissingStyleContract>().toBeNever();
});

it("adds classes to named parts while preserving built-in button styles", () => {
  const { container, rerender } = render(
    <Button variant="danger" loading>
      Save
    </Button>,
  );
  const builtIn = screen.getByRole("button").className.split(" ");
  rerender(
    <Button
      variant="danger"
      loading
      classNames={{
        root: "extra",
        danger: "dangerSkin",
        label: "caption",
        icon: "graphic",
        spinner: "wheel",
      }}
    >
      Save
    </Button>,
  );
  const button = screen.getByRole("button");
  for (const className of [...builtIn, "extra", "dangerSkin"])
    expect(button.classList.contains(className)).toBe(true);
  expect(container.querySelector(".graphic .wheel")).toBeTruthy();
  expect(container.querySelector(".caption")?.textContent).toBe("Save");
  rerender(<Button>Save</Button>);
  expect(button.classList.contains("extra")).toBe(false);
});

it("applies part styles to the actual DOM and combines external descriptions with field hints", () => {
  const options = [{ value: 1, label: "One" }];
  const { container } = render(
    <MemoryRouter>
      <Card classNames={{ root: "surface" }}>
        <span id="external">Explanation</span>
        <Input
          label="Name"
          id="name"
          hint="Hint"
          aria-describedby="external"
          classNames={{ root: "field", control: "text", label: "title", hint: "hint" }}
        />
        <Textarea label="Comment" error="Missing" classNames={{ error: "message" }} />
        <Select label="City" classNames={{ wrapper: "select", icon: "chevron", control: "city" }}>
          <option>Bar</option>
        </Select>
        <Checkbox label="A" classNames={{ control: "check" }} />
        <Radio label="B" classNames={{ label: "radioLabel" }} />
        <CheckboxGroup
          value={[]}
          name="many"
          options={options}
          onChange={() => {}}
          legend="Many"
          classNames={{ root: "checks", option: "option", control: "optionControl" }}
        />
        <RadioGroup
          value={1}
          name="one"
          options={options}
          onChange={() => {}}
          legend="Single"
          classNames={{ legend: "legend", label: "optionLabel" }}
        />
        <Link to="/" classNames={{ root: "link", active: "active" }}>
          Here
        </Link>
        <Dropdown
          label="Menu"
          triggerClassNames={{ ...linkStyles, root: "customTrigger" }}
          icon={<i />}
          classNames={{
            root: "dropdown",
            trigger: "trigger",
            label: "triggerLabel",
            icon: "icon",
            arrow: "arrow",
            options: "panel",
          }}
        >
          Item
        </Dropdown>
        <Accordion
          heading={<h3>Topics</h3>}
          collapseAllLabel="Collapse all"
          items={[{ id: "item", label: "Header", content: "Content" }]}
          classNames={{
            header: "topics",
            collapseAll: "collapse",
            item: "item",
            summary: "summary",
            icon: "marker",
            content: "body",
          }}
        />
        <Dialog
          open={false}
          title="Test"
          closeLabel="Close"
          closeClassNames={{ ...buttonStyles.outline, root: "customClose" }}
          onClose={() => {}}
          classNames={{
            root: "modal",
            content: "frame",
            header: "header",
            close: "close",
            title: "heading",
          }}
        >
          Content
        </Dialog>
      </Card>
    </MemoryRouter>,
  );
  for (const selector of [
    ".surface .field input.text",
    ".field label.title",
    ".field small.hint",
    "small.message",
    ".select select.city",
    ".select svg.chevron",
    "input.check",
    "span.radioLabel",
    ".checks .option .optionControl",
    "legend.legend",
    "span.optionLabel",
    "a.link.active",
    ".dropdown button.trigger.customTrigger .triggerLabel .arrow",
    ".trigger .icon",
    ".dropdown .panel",
    ".topics h3",
    ".topics button.collapse",
    "details.item .summary .marker",
    "details.item .body",
    "dialog.modal .frame .header .close.customClose",
    ".header h2.heading",
  ])
    expect(container.querySelector(selector), selector).toBeTruthy();
  expect(screen.getByLabelText("Name").getAttribute("aria-describedby")).toBe("external name-note");
  expect(container.querySelector("[classnames]")).toBeNull();
});

it("does not navigate or invoke onClick for disabled links", async () => {
  const click = vi.fn();
  render(
    <Link to="/other" disabled onClick={click}>
      Locked
    </Link>,
  );
  const link = screen.getByRole("link");
  await userEvent.click(link);
  expect(link.getAttribute("aria-disabled")).toBe("true");
  expect(link.hasAttribute("href")).toBe(false);
  expect(link.tabIndex).toBe(-1);
  expect(click).not.toHaveBeenCalled();
});

it("changes RadioGroup styles and labels without moving focus or changing selection", () => {
  const options = [
    { value: 1, label: "First" },
    { value: 2, label: "Second" },
  ];
  const onChange = vi.fn();
  const props = { name: "number", legend: "Number", options, value: 2, onChange };
  const { rerender } = render(<RadioGroup {...props} classNames={{ control: "previous" }} />);
  const input = screen.getByRole("radio", { name: "Second", checked: true });
  input.focus();
  rerender(
    <RadioGroup
      {...props}
      options={[options[0]!, { value: 2, label: "Two" }]}
      classNames={{ control: "current", label: "caption" }}
    />,
  );
  expect(screen.getByRole("radio", { name: "Two", checked: true })).toBe(input);
  expect(document.activeElement).toBe(input);
  expect(input.classList.contains("previous")).toBe(false);
  expect(input.classList.contains("current")).toBe(true);
  expect(screen.getByText("Two").classList.contains("caption")).toBe(true);
  expect(onChange).not.toHaveBeenCalled();
});

it("keeps the native button and uses the latest handler when its appearance changes", async () => {
  const first = vi.fn();
  const next = vi.fn();
  const user = userEvent.setup();
  const { rerender } = render(<Button onClick={first}>Choose</Button>);
  const button = screen.getByRole("button");
  await user.click(button);
  expect(first).toHaveBeenCalledTimes(1);
  rerender(
    <Button classNames={linkStyles} variant="danger" onClick={next}>
      Choose
    </Button>,
  );
  expect(screen.getByRole("button")).toBe(button);
  expect(button.classList.contains(linkStyles.appearance)).toBe(true);
  expect(button.classList.contains(buttonStyles.danger.press!)).toBe(BUTTON_PRESS_ENABLED);
  expect(button.classList.contains(buttonStyles.danger.root!)).toBe(false);
  await user.keyboard("{Enter}");
  expect(first).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledTimes(1);
  rerender(
    <Button classNames={linkStyles} loading onClick={next}>
      Choose
    </Button>,
  );
  await user.click(button);
  expect(next).toHaveBeenCalledTimes(1);
});

it("preserves link targets, click cancellation and disabled behavior with a button appearance", async () => {
  const user = userEvent.setup();
  const click = vi.fn();
  const { rerender } = render(
    <MemoryRouter>
      <Link
        to="/next"
        classNames={buttonStyles.outline}
        onClick={(event) => {
          event.preventDefault();
          click(event.currentTarget);
        }}
      >
        Next
      </Link>
    </MemoryRouter>,
  );
  const link = screen.getByRole("link");
  await user.click(link);
  expect(click).toHaveBeenCalledExactlyOnceWith(link);
  expect(link.getAttribute("href")).toBe("/next");
  expect(link.hasAttribute("aria-current")).toBe(false);
  expect(link.classList.contains(buttonStyles.outline.root!)).toBe(true);
  expect(link.classList.contains(buttonStyles.outline.press!)).toBe(BUTTON_PRESS_ENABLED);
  rerender(
    <MemoryRouter>
      <Link to="/next" disabled classNames={buttonStyles.danger} onClick={click}>
        Next
      </Link>
    </MemoryRouter>,
  );
  const locked = screen.getByRole("link");
  expect(locked).toBe(link);
  expect(locked.hasAttribute("href")).toBe(false);
  expect(locked.getAttribute("aria-disabled")).toBe("true");
  await user.click(locked);
  expect(click).toHaveBeenCalledTimes(1);
});
it.each([Input, Select, Textarea])(
  "reserves space without announcing an empty field error for %s",
  (Control) => {
    const { rerender } = render(<Control label="Code" reserveMessage />);
    const field = screen.getByLabelText("Code");
    expect(field.hasAttribute("aria-describedby")).toBe(false);
    expect(field.getAttribute("aria-invalid")).toBe("false");
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<Control label="Code" reserveMessage error="Incorrect code" />);
    expect(screen.getByLabelText("Code")).toBe(field);
    expect(field.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  },
);
it.each([Input, Select, Textarea])(
  "keeps a visible field error authoritative for %s",
  (Control) => {
    render(
      <Control label="Field" error="Required" aria-invalid={false} aria-describedby="external" />,
    );
    const field = screen.getByLabelText("Field");
    const alert = screen.getByRole("alert");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe("external " + alert.id);
  },
);
