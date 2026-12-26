import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePageAccess, useSessionSelection, sessionOptions } from "@/entities/session";
import { selectActiveSession } from "@/features/session/model";
import { defaultLocale } from "@/shared/config/locale";
import { sessionFor } from "@/mocks/data/scenarios";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("only updates consumers whose selected session facts changed", async () => {
  vi.stubGlobal("__DEV_TOOLS__", true);
  const client = new QueryClient();
  const key = sessionOptions(defaultLocale).queryKey;
  const customer = sessionFor("customer", defaultLocale);
  client.setQueryData(key, customer);
  const nameRender = vi.fn();
  const requestsRender = vi.fn();
  const providerRender = vi.fn();
  function Name() {
    const state = useSessionSelection(selectActiveSession);
    nameRender();
    return state.status === "ready" && <span>{state.value?.name}</span>;
  }
  function Requests() {
    const state = usePageAccess("customer");
    requestsRender();
    return state.status === "ready" && state.value && <span>requests</span>;
  }
  function Provider() {
    const state = usePageAccess("provider");
    providerRender();
    return state.status === "ready" && state.value && <span>provider</span>;
  }
  render(
    <QueryClientProvider client={client}>
      <Name />
      <Requests />
      <Provider />
    </QueryClientProvider>,
  );
  expect(screen.getByText(customer.display_name)).toBeTruthy();
  expect(screen.getByText("requests")).toBeTruthy();
  vi.clearAllMocks();
  const provider = {
    // Only the role changes in this step.
    ...sessionFor("provider", defaultLocale),
    display_name: customer.display_name,
    auth_method: customer.auth_method,
  };
  act(() => {
    client.setQueryData(key, provider);
  });
  await screen.findByText("provider");
  expect(nameRender).not.toHaveBeenCalled();
  expect(requestsRender).not.toHaveBeenCalled();
  vi.clearAllMocks();
  act(() => {
    client.setQueryData(key, { ...provider, auth_method: "telegram" });
  });
  await waitFor(() => expect(nameRender).toHaveBeenCalled());
  expect(requestsRender).not.toHaveBeenCalled();
  expect(providerRender).not.toHaveBeenCalled();
  vi.clearAllMocks();
  act(() => {
    client.setQueryData(key, { ...provider, auth_method: "telegram", display_name: "New name" });
  });
  await screen.findByText("New name");
  expect(providerRender).not.toHaveBeenCalled();
  expect(requestsRender).not.toHaveBeenCalled();
  act(() => {
    client.setQueryData(key, sessionFor("guest", defaultLocale));
  });
  await waitFor(() => expect(screen.queryByText("requests")).toBeNull());
  expect(screen.queryByText("New name")).toBeNull();
  expect(screen.queryByText("provider")).toBeNull();
});
