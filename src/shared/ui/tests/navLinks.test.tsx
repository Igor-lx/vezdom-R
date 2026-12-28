import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { NavLinks, Separator } from "..";

afterEach(cleanup);

it("omits an empty list and keeps the focused anchor when items, language and styles change", () => {
  const { rerender } = render(<NavLinks items={[]} />);
  expect(screen.queryByRole("list")).toBeNull();
  rerender(
    <NavLinks items={[{ to: "#intro", label: "Introduction" }]} separator={<Separator />} />,
  );
  expect(screen.getByRole("list").querySelector("[aria-hidden]")).toBeNull();
  const intro = screen.getByRole("link");
  intro.focus();
  rerender(
    <NavLinks
      aria-label="Contenu"
      classNames={{ root: "links", item: "entry", link: "jump", separator: "divider" }}
      separator={<Separator variant="line" />}
      items={[
        { to: "#new", label: "Nouveau" },
        { to: "#intro", label: "Début" },
        { to: "#end", label: "Fin" },
      ]}
    />,
  );
  const list = screen.getByRole("list", { name: "Contenu" });
  expect(list.matches(".links")).toBe(true);
  expect(list.querySelectorAll(".entry .jump")).toHaveLength(3);
  expect(list.querySelectorAll(".divider[aria-hidden=true]")).toHaveLength(2);
  expect(list.querySelector("li:first-child .divider")).toBeNull();
  expect(list.querySelectorAll(".divider + .jump")).toHaveLength(2);
  expect(
    within(list)
      .getAllByRole("link")
      .map((node) => node.getAttribute("href")),
  ).toEqual(["#new", "#intro", "#end"]);
  expect(document.activeElement).toBe(intro);
  expect(intro.textContent).toBe("Début");
});

it("routes fragments with the current query, respects supplied events and disables links", async () => {
  function CurrentLocation() {
    const { pathname, search, hash } = useLocation();
    return <output>{pathname + search + hash}</output>;
  }
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <MemoryRouter initialEntries={["/page?ref=menu"]}>
      <NavLinks
        items={[
          { to: "#overview", label: "Overview", onClick },
          { to: "#future", label: "Future", disabled: true, onClick },
          { to: "/next", label: "Next", end: true },
        ]}
      />
      <CurrentLocation />
    </MemoryRouter>,
  );
  const future = screen.getByRole("link", { name: "Future" });
  expect(future.hasAttribute("href")).toBe(false);
  await user.click(future);
  expect(onClick).not.toHaveBeenCalled();
  const overview = screen.getByRole("link", { name: "Overview" });
  overview.focus();
  await user.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByRole("status").textContent).toBe("/page?ref=menu#overview");
  const next = screen.getByRole("link", { name: "Next" });
  await user.click(next);
  expect(next.getAttribute("aria-current")).toBe("page");
});

it("separates local item identity from HTML id for repeated navigation", () => {
  const view = (to: string) => (
    <>
      <NavLinks items={[{ itemKey: "one", label: "One", to }]} />
      <NavLinks items={[{ itemKey: "one", label: "Two", to, id: "second-menu-link" }]} />
    </>
  );
  const { rerender, container } = render(view("#ru"));
  const first = screen.getByText("One");
  first.focus();
  rerender(view("#en"));
  expect(document.activeElement).toBe(first);
  expect(first.getAttribute("href")).toBe("#en");
  expect(container.querySelectorAll("[id]")).toHaveLength(1);
  expect(screen.getByText("Two").id).toBe("second-menu-link");
});
