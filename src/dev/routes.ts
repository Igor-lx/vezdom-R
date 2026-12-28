import { devPaths } from "@/shared/config/routes";
import type { RouteObject } from "react-router-dom";

// Build lazy imports only in the development branch so Vite can omit the chunks in production.
export function createDevRoute(): RouteObject {
  return {
    path: devPaths.root,
    lazy: { Component: async () => (await import("./DevLayout")).DevLayout },
    children: [
      {
        index: true,
        lazy: { Component: async () => (await import("./RoutesPage/RoutesPage")).RoutesPage },
      },
      {
        path: devPaths.ui,
        lazy: { Component: async () => (await import("./UiPage/UiPage")).UiPage },
      },
      {
        path: devPaths.mocks,
        lazy: { Component: async () => (await import("./MocksPage/MocksPage")).MocksPage },
      },
    ],
  };
}

// React Router resolves lazy properties in place. Each section needs its own lazy object.
export function createExampleRoute() {
  return {
    path: devPaths.example,
    lazy: { Component: async () => (await import("./ExamplePage/ExamplePage")).ExamplePage },
  } satisfies RouteObject;
}
