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

// Keep the sample outside DevLayout so it has the same shell as a regular page.
export const exampleRoute = {
  path: "example",
  lazy: { Component: async () => (await import("./ExamplePage/ExamplePage")).ExamplePage },
} satisfies RouteObject;
