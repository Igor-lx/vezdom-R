import { createRef, StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  Accordion,
  Card,
  Button,
  Checkbox,
  CheckboxGroup,
  Dropdown,
  Input,
  Link,
  Radio,
  RadioGroup,
  Select,
  Textarea,
} from "..";

afterEach(cleanup);

it("forwards the button ref and submits only when explicitly requested", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((e) => e.preventDefault());
  const ref = createRef<HTMLButtonElement>();
  render(
    <form onSubmit={submit}>
      <Button ref={ref} icon={<i />}>
        Default
      </Button>
      <Button type="submit">Submit</Button>
    </form>,
  );
  expect(ref.current?.type).toBe("button");
  await user.click(ref.current!);
  expect(submit).not.toHaveBeenCalled();
  await user.click(screen.getByText("Submit"));
  expect(submit).toHaveBeenCalledTimes(1);
});

it("preserves active, exact, hash, external, download and new tab links", () => {
  render(
    <MemoryRouter initialEntries={["/ru/provider"]}>
      <Link to="/ru" activeClassName="here">
        Parent
      </Link>
      <Link to="/ru" end activeClassName="here">
        Home
      </Link>
      <Link to="#section">Section</Link>
      <Link to="mailto:test@example.org">Email</Link>
      <Link to="/file" download="file.pdf">
        File
      </Link>
      <Link to="/ru" target="_blank">
        New
      </Link>
      <Link to="//example.org" target="_blank" rel="external">
        Other
      </Link>
    </MemoryRouter>,
  );
  expect(screen.getByText("Parent").classList.contains("here")).toBe(true);
  expect(screen.getByText("Home").classList.contains("here")).toBe(false);
  expect(screen.getByText("Section").getAttribute("href")).toBe("#section");
  expect(screen.getByText("Email").getAttribute("href")).toBe("mailto:test@example.org");
  expect(screen.getByText("File").getAttribute("download")).toBe("file.pdf");
  expect(screen.getByText("New").getAttribute("rel")).toBe("noopener noreferrer");
  expect(screen.getByText("Other").getAttribute("rel")).toBe("external");
});

it("retains refs, ids and user input across label, validation and disabled changes", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLInputElement>();
  const fields = (disabled: boolean) => (
    <>
      <Input
        id="customer"
        name="user"
        label={disabled ? "Ime" : "Name"}
        ref={ref}
        hint="Hint"
        error={disabled ? "Error" : undefined}
        disabled={disabled}
      />
      <Textarea label="Text" disabled={disabled} />
      <Select label="City" disabled={disabled}>
        <option>A</option>
        <option>B</option>
      </Select>
      <Checkbox label="Pick" disabled={disabled} />
      <Radio label="Call" name="contact" disabled={disabled} />
    </>
  );
  const { rerender } = render(fields(false));
  expect(ref.current?.id).toBe("customer");
  expect(document.getElementById("customer-note")?.textContent).toBe("Hint");
  await user.type(ref.current!, "Eva");
  await user.type(screen.getByLabelText("Text"), "Message");
  await user.selectOptions(screen.getByLabelText("City"), "B");
  await user.click(screen.getByLabelText("Pick"));
  await user.click(screen.getByLabelText("Call"));
  rerender(fields(true));
  expect(ref.current).toBe(screen.getByLabelText("Ime"));
  expect(screen.getByRole("alert").textContent).toBe("Error");
  rerender(fields(false));
  expect(ref.current?.value).toBe("Eva");
  expect((screen.getByLabelText("Text") as HTMLTextAreaElement).value).toBe("Message");
  expect((screen.getByLabelText("City") as HTMLSelectElement).value).toBe("B");
  for (const label of ["Pick", "Call"])
    expect((screen.getByLabelText(label) as HTMLInputElement).checked).toBe(true);
});

it("keeps typed group values, selection order and individual and group locks", async () => {
  const user = userEvent.setup();
  const check = vi.fn(),
    radio = vi.fn();
  const options = [
    { value: 0, label: "Zero" },
    { value: 2, label: "Two" },
    { value: 3, label: "Locked", disabled: true },
  ];
  const items = [0];
  const group = (disabled: boolean) => (
    <CheckboxGroup
      name="numbers"
      legend="Numbers"
      value={items}
      options={options}
      disabled={disabled}
      onChange={check}
    />
  );
  const { rerender } = render(group(false));
  await user.click(screen.getByLabelText("Two"));
  expect(check).toHaveBeenLastCalledWith([0, 2]);
  await user.click(screen.getByLabelText("Zero"));
  expect(check).toHaveBeenLastCalledWith([]);
  await user.click(screen.getByLabelText("Locked"));
  rerender(group(true));
  await user.click(screen.getByLabelText("Zero"));
  expect(check).toHaveBeenCalledTimes(2);
  expect(items).toEqual([0]);
  rerender(<RadioGroup name="one" legend="One" options={options} value={0} onChange={radio} />);
  for (const label of ["Zero", "Locked", "Two"]) await user.click(screen.getByLabelText(label));
  expect(radio).toHaveBeenCalledExactlyOnceWith(2);
});

it("closes on selection, blur, outside press and disable without losing focus on internal moves", async () => {
  const user = userEvent.setup();
  const action = vi.fn();
  const menu = (disabled: boolean) => (
    <StrictMode>
      <Dropdown label="Menu" disabled={disabled}>
        <button onClick={action}>
          <span>Action</span>
        </button>
      </Dropdown>
      <button>Outside</button>
    </StrictMode>
  );
  const { rerender } = render(menu(false));
  const trigger = screen.getByRole("button", { name: "Menu" });
  const expanded = () => trigger.getAttribute("aria-expanded");
  await user.click(trigger);
  await user.click(screen.getByText("Action"));
  expect(action).toHaveBeenCalledOnce();
  expect(expanded()).toBe("false");
  await user.click(trigger);
  await user.tab();
  expect(expanded()).toBe("true");
  await user.tab();
  expect(expanded()).toBe("false");
  await user.click(trigger);
  await user.pointer({ target: document.body, keys: "[MouseLeft]" });
  expect(expanded()).toBe("false");
  await user.click(trigger);
  rerender(menu(true));
  rerender(menu(false));
  expect(expanded()).toBe("false");
});

it("reports accordion transitions with the caller's item id", async () => {
  const change = vi.fn();
  const user = userEvent.setup();
  render(
    <Accordion
      items={[{ id: "intro", label: "Read", content: <div>Text</div> }]}
      onItemToggle={change}
    />,
  );
  expect(change).not.toHaveBeenCalled();
  await user.click(screen.getByText("Read"));
  await waitFor(() => expect(change).toHaveBeenLastCalledWith("intro", true));
  await user.click(screen.getByText("Read"));
  await waitFor(() => expect(change).toHaveBeenLastCalledWith("intro", false));
  expect(change).toHaveBeenCalledTimes(2);
});

it("collapses only its own panels and reports each transition once", async () => {
  const change = vi.fn();
  const user = userEvent.setup();
  const nested = <Accordion items={[{ id: "inside", label: "Nested", content: "Details" }]} />;
  render(
    <Accordion
      multiple
      collapseAllLabel="Collapse all"
      items={[
        { id: "first", label: "First", content: nested },
        { id: "second", label: "Second", content: "Text" },
      ]}
      onItemToggle={change}
    />,
  );
  const first = screen.getByText("First");
  const inner = screen.getByText("Nested");
  await user.click(first);
  await user.click(inner);
  await user.click(screen.getByText("Second"));
  await waitFor(() => expect(change).toHaveBeenCalledTimes(2));
  await user.click(screen.getByRole("button", { name: "Collapse all" }));
  await waitFor(() => expect(change).toHaveBeenCalledTimes(4));
  expect(change).toHaveBeenCalledWith("first", false);
  expect(change).toHaveBeenCalledWith("second", false);
  expect(inner.closest("details")?.open).toBe(true);
  expect(document.activeElement).toBe(first);
});

it("notifies dropdown callers once per transition, including Escape and disable", async () => {
  const changed = vi.fn();
  const user = userEvent.setup();
  const menu = (disabled = false) => (
    <StrictMode>
      <Dropdown label="Actions" disabled={disabled} onOpenChange={changed}>
        <Button>Item</Button>
      </Dropdown>
    </StrictMode>
  );
  const { rerender } = render(menu());
  expect(changed).not.toHaveBeenCalled();
  const trigger = screen.getByRole("button", { name: "Actions" });
  await user.click(trigger);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Item" }));
  const focus = vi.spyOn(trigger, "focus");
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(trigger);
  expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
  await user.click(trigger);
  rerender(menu(true));
  rerender(menu());
  await user.click(trigger);
  focus.mockClear();
  await user.click(screen.getByRole("button", { name: "Item" }));
  expect(document.activeElement).toBe(trigger);
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(changed.mock.calls).toEqual([[true], [false], [true], [false], [true], [false]]);
});

it("passes native field events to the caller and accepts shared style maps", async () => {
  const user = userEvent.setup();
  const changes = vi.fn();
  const focus = vi.fn();
  const parts = { root: "container", control: "target", label: "caption" };
  render(
    <Card onFocus={focus}>
      <Input label="Name" classNames={parts} onChange={changes} />
      <Textarea label="Message" classNames={parts} onChange={changes} />
      <Select label="City" classNames={parts} onChange={changes}>
        <option>A</option>
        <option>B</option>
      </Select>
      <Checkbox label="Answer" classNames={parts} onChange={changes} />
      <Radio label="Day" classNames={parts} onChange={changes} />
    </Card>,
  );
  const controls = ["Name", "Message", "City", "Answer", "Day"].map((label) =>
    screen.getByLabelText(label),
  );
  for (const field of controls) expect(field.matches(".container .target")).toBe(true);
  await user.type(controls[0]!, "A");
  await user.type(controls[1]!, "B");
  await user.selectOptions(controls[2]!, "B");
  await user.click(controls[3]!);
  await user.click(controls[4]!);
  expect(changes.mock.calls.map(([event]) => event.target)).toEqual(controls);
  expect(focus).toHaveBeenCalledTimes(5);
});

it("updates optional placeholders without changing the values or focus", async () => {
  const user = userEvent.setup();
  const fields = (example?: string) => (
    <>
      <Input label="City" placeholder={example} />
      <Textarea label="Location" placeholder={example} />
    </>
  );
  const { rerender } = render(fields());
  const city = screen.getByLabelText("City");
  const location = screen.getByLabelText("Location");
  expect(city.hasAttribute("placeholder")).toBe(false);
  rerender(fields("First example"));
  expect(screen.getAllByPlaceholderText("First example")).toEqual([city, location]);
  await user.type(city, "A");
  await user.type(location, "B");
  rerender(fields("Second example"));
  expect(screen.getAllByPlaceholderText("Second example")).toEqual([city, location]);
  expect(document.activeElement).toBe(location);
  expect(screen.getByDisplayValue("A")).toBe(city);
  expect(screen.getByDisplayValue("B")).toBe(location);
});
