import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { initI18n } from "@/shared/i18n";
import { AccessMethods } from "../AccessMethods";

afterEach(cleanup);

it("keeps the address and code usable when a delivery fails and retries on request", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  const email = "test@example.com";
  const request = vi
    .fn()
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce({ resendAt: Date.now() })
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce({ resendAt: Date.now() + 60_000 });
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AccessMethods
          mode="signIn"
          defaultEmail={email}
          onTelegram={vi.fn()}
          onEmail={vi.fn()}
          onRequestCode={request}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const send = screen.getByRole("button", { name: "Продолжить с Email" });
  await user.click(send);
  expect((await screen.findByRole("alert")).textContent).toContain("Не удалось отправить код");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  await user.click(send);
  const code = await screen.findByLabelText(/код из письма/);
  await user.type(code, "012345");
  const resend = screen.getByRole("button", { name: "Отправить код ещё раз" });
  await user.click(resend);
  await screen.findByRole("alert");
  expect(screen.getByDisplayValue("012345")).toBe(code);
  await user.click(resend);
  await screen.findByText(/повторно отправили/);
  expect(screen.getByDisplayValue("")).toBe(code);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(request.mock.calls.map(([address]) => address)).toEqual([email, email, email, email]);
  client.clear();
});
