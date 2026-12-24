import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { NavLinks } from "..";

afterEach(cleanup);

it("omits an empty list and keeps the focused anchor when items, language and styles change", () => {
  const { rerender } = render(<NavLinks items={[]} />);
  expect(screen.queryByRole("list")).toBeNull();
  rerender(<NavLinks items={[{ to: "#intro", label: "Introduction" }]} />);
  const intro = screen.getByRole("link");
  intro.focus();
  rerender(
    <NavLinks
      aria-label="Contenu"
      classNames={{ root: "links", item: "entry", link: "jump" }}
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
  expect(
    within(list)
      .getAllByRole("link")
      .map((node) => node.getAttribute("href")),
  ).toEqual(["#new", "#intro", "#end"]);
  expect(document.activeElement).toBe(intro);
  expect(intro.textContent).toBe("Début");
});

it("uses native fragments, routing, supplied events and genuine disabled links", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <MemoryRouter>
      <NavLinks
        items={[
          { to: "#overview", label: "Overview", onClick },
          { to: "#future", label: "Future", disabled: true, onClick },
          { to: "/next", label: "Next", end: true },
        ]}
      />
      <div id="overview" />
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
  await vi.waitFor(() => expect(window.location.hash).toBe("#overview"));
  window.history.replaceState(null, "", window.location.pathname);
  const next = screen.getByRole("link", { name: "Next" });
  await user.click(next);
  expect(next.getAttribute("aria-current")).toBe("page");
});
