import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Breadcrumbs } from "..";

afterEach(cleanup);

it("uses the supplied trail, with a single current page even at the home URL", () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Breadcrumbs
        aria-label="Path"
        ancestors={[{ label: "Start", to: "/" }]}
        current="Customers"
      />
    </MemoryRouter>,
  );
  const nav = screen.getByRole("navigation", { name: "Path" });
  expect(within(nav).getByRole("link", { name: "Start" }).getAttribute("href")).toBe("/");
  expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe("Customers");
  expect(within(nav).getByText("/").getAttribute("aria-hidden")).toBe("true");
});

it("supports multiple parent links, custom separators and part styles", () => {
  render(
    <MemoryRouter>
      <Breadcrumbs
        aria-label="Trail"
        ancestors={[
          { to: "/", label: "Start" },
          { to: "/list", label: "List" },
        ]}
        separator="›"
        current="Item"
        classNames={{
          root: "trail",
          list: "steps",
          item: "parent",
          link: "jump",
          separator: "divider",
          current: "here",
        }}
      />
    </MemoryRouter>,
  );
  const nav = screen.getByRole("navigation", { name: "Trail" });
  expect(nav.matches(".trail")).toBe(true);
  expect(
    [...nav.querySelectorAll(".steps .parent a.jump")].map((link) => link.getAttribute("href")),
  ).toEqual(["/", "/list"]);
  expect(nav.querySelectorAll(".divider")).toHaveLength(2);
  expect(within(nav).getAllByText("›")).toHaveLength(2);
  expect(nav.querySelector(".here")?.textContent).toBe("Item");
});
