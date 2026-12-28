import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { initI18n } from "@/shared/i18n";
import { SESSION_NAME_LIMIT } from "@/shared/config/tuning/layout";
import { formatSessionName } from "../formatSessionName";
import { SessionActions } from "../SessionActions";

afterEach(cleanup);

it("truncates the visible name only at a grapheme boundary", () => {
  const prefix = "A".repeat(SESSION_NAME_LIMIT - 1);
  for (const letter of ["Б", "e\u0301", "👩‍🔧"]) {
    const exact = prefix + letter;
    expect(formatSessionName(exact)).toBe(exact);
    expect(formatSessionName(exact + "Z")).toBe(exact + "…");
  }
});

it("keeps the same control while session data loads, fails, retries and resolves", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  const onRetry = vi.fn();
  const { rerender } = render(<SessionActions kind="loading" />);
  const action = screen.getByRole("button", { name: "Загрузка…" });
  expect(action.hasAttribute("disabled")).toBe(true);
  rerender(<SessionActions kind="error" onRetry={onRetry} />);
  expect(screen.getByRole("button", { name: "Повторить" })).toBe(action);
  await user.click(action);
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<SessionActions kind="guest" onSignIn={vi.fn()} onRegister={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Войти" })).toBe(action);
  expect(action.hasAttribute("title")).toBe(false);
  expect(action.getAttribute("aria-haspopup")).toBe("dialog");
});

it("forwards the three actions independently without a router or a session provider", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  const onSignIn = vi.fn();
  const onRegister = vi.fn();
  const onSignOut = vi.fn();
  const guest = { kind: "guest", onSignIn, onRegister } as const;
  const { rerender } = render(<SessionActions {...guest} />);
  const submit = screen.getByRole("button", { name: "Войти" });
  await user.click(submit);
  expect(onSignIn).toHaveBeenCalledOnce();
  expect(onRegister).not.toHaveBeenCalled();
  const classNames = { action: "custom" };
  rerender(<SessionActions {...guest} classNames={classNames} />);
  expect(document.activeElement).toBe(submit);
  expect(submit.classList.contains("custom")).toBe(true);
  await user.click(screen.getByRole("button", { name: "Регистрация" }));
  expect(onRegister).toHaveBeenCalledOnce();
  expect(onSignIn).toHaveBeenCalledOnce();

  const signedIn = { kind: "signedIn", name: "Анна", onSignOut, failed: false } as const;
  rerender(<SessionActions {...signedIn} pending classNames={classNames} />);
  expect(screen.getByRole("button", { name: "Выйти" })).toBe(submit);
  expect(submit.classList.contains("custom")).toBe(true);
  expect(submit.hasAttribute("aria-haspopup")).toBe(false);
  expect(screen.getByText("Анна").closest("a,button")).toBeNull();
  expect(screen.getAllByRole("button")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Выйти" }));
  expect(onSignOut).not.toHaveBeenCalled();
  rerender(<SessionActions {...signedIn} pending={false} />);
  await user.click(screen.getByRole("button", { name: "Выйти" }));
  expect(onSignOut).toHaveBeenCalledOnce();
});
