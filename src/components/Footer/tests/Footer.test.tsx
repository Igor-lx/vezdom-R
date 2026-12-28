import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { initI18n } from "@/shared/i18n";
import type { Language } from "@/shared/config/types";
import { ContactList } from "@/components/ContactList/ContactList";
import { FooterLanguages } from "../FooterLanguages";

vi.mock(import("@/shared/i18n/glossary"), async (original) => {
  const source = await original();
  const languages = {
    ...source.languages,
    fr: "Français",
    de: "Deutsch",
    es: "Español",
    it: "Italiano",
    tr: "Türkçe",
    pl: "Polski",
    uk: "Українська",
  };
  return { ...source, languages, languageCodes: Object.keys(languages) as Language[] };
});
afterEach(cleanup);

it("uses one list of translated destinations for the mobile disclosure and the desktop row", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/montenegro/ru/partners?x=1#about"]}>
      <FooterLanguages lang="ru" />
    </MemoryRouter>,
  );
  const nav = within(screen.getByRole("navigation", { name: "Язык" }));
  const toggle = nav.getByRole("button", { name: /Русский.*10/ });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  await user.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  const links = nav.getAllByRole("link");
  expect(links).toHaveLength(10);
  expect(nav.getByRole("link", { name: "Français" }).getAttribute("href")).toBe(
    "/montenegro/fr/partners?x=1#about",
  );
  expect(
    links.every((link) => link.parentElement?.id === toggle.getAttribute("aria-controls")),
  ).toBe(true);
  await user.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

it("enables only the supplied contact action and updates it without changing the button", async () => {
  const user = userEvent.setup();
  const action = vi.fn();
  const view = render(<ContactList showSocial />);
  const telegram = screen.getByRole("button", { name: "Telegram" });
  expect(telegram.hasAttribute("disabled")).toBe(true);
  view.rerender(<ContactList showSocial onSocialClick={{ telegram: action }} />);
  expect(screen.getByRole("button", { name: "Telegram" })).toBe(telegram);
  await user.click(telegram);
  expect(action).toHaveBeenCalledOnce();
  expect(screen.getByRole("button", { name: "Instagram" }).hasAttribute("disabled")).toBe(true);
});
