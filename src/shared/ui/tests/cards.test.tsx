import { createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CardGroups, LinkCard } from "..";

afterEach(cleanup);

it("orders shared rows, skips empty or duplicate groups and keeps unplaced cards", () => {
  const items = [
    { id: "one", section: "a" },
    { id: "two", section: "b" },
    { id: "three", section: "c" },
  ];
  const view = render(
    <CardGroups
      items={items}
      rows={[["empty"], ["c", "a"], ["a"]]}
      renderHeading={(section) => section}
      renderCard={({ id }) => <span>{id}</span>}
      classNames={{ row: "row" }}
    />,
  );
  const rows = view.container.querySelectorAll(".row");
  expect(
    Array.from(rows, (row) => Array.from(row.querySelectorAll("li"), (item) => item.textContent)),
  ).toEqual([["three", "one"], ["two"]]);
});

it("groups interleaved records by stable keys, including groups with identical captions", () => {
  const items = [
    { id: "one", section: "a" },
    { id: "two", section: "b" },
    { id: "three", section: "a" },
  ];
  const view = render(
    <CardGroups
      items={items}
      renderHeading={() => "Same title"}
      renderCard={({ id }) => <span>{id}</span>}
      classNames={{ divider: "rule" }}
    />,
  );
  const groups = screen.getAllByRole("list", { name: "Same title" });
  expect(groups).toHaveLength(2);
  expect(
    within(groups[0]!)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["one", "three"]);
  expect(groups[1]?.textContent).toBe("two");
  expect(view.container.querySelectorAll(".rule")).toHaveLength(2);
  view.rerender(<CardGroups items={[]} renderHeading={() => null} renderCard={() => null} />);
  expect(view.container.childElementCount).toBe(0);
});

it("keeps a single accessible link when its content, destination and styles change", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLAnchorElement>();
  const click = vi.fn((event) => event.preventDefault());
  const props = { ref, label: "First", description: "Details", to: "/a", onClick: click };
  const view = render(<LinkCard {...props} />);
  const link = screen.getByRole("link", { name: "First", description: "Details" });
  expect(ref.current).toBe(link);
  await user.tab();
  expect(document.activeElement).toBe(link);
  view.rerender(<LinkCard {...props} label="Second" to="/b" classNames={{ label: "custom" }} />);
  expect(screen.getByRole("link", { name: "Second" })).toBe(link);
  expect(document.activeElement).toBe(link);
  expect(link.getAttribute("href")).toBe("/b");
  expect(link.querySelector(".custom")?.textContent).toBe("Second");
  await user.keyboard("{Enter}");
  await user.click(screen.getByText("Details"));
  expect(click).toHaveBeenCalledTimes(2);
  view.rerender(<LinkCard {...props} disabled />);
  expect(link.hasAttribute("href")).toBe(false);
  await user.click(link);
  expect(click).toHaveBeenCalledTimes(2);
});
