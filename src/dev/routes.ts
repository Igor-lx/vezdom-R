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
