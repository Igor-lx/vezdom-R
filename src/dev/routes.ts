import type { RouteObject } from "react-router-dom";

export const devRoutes: RouteObject = {
  path: "dev",
  lazy: { Component: async () => (await import("./DevLayout")).DevLayout },
  children: [
    {
      index: true,
      lazy: { Component: async () => (await import("./RoutesPage/RoutesPage")).RoutesPage },
    },
    { path: "ui", lazy: { Component: async () => (await import("./UiPage/UiPage")).UiPage } },
    {
      path: "mocks",
      lazy: { Component: async () => (await import("./MocksPage/MocksPage")).MocksPage },
    },
  ],
};

// React Router resolves lazy properties in place. Each section needs its own lazy object.
export function createExampleRoute() {
  return {
    path: "example",
    lazy: { Component: async () => (await import("./ExamplePage/ExamplePage")).ExamplePage },
  } satisfies RouteObject;
}
