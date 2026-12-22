import { createBrowserRouter, Navigate, useLocation } from "react-router-dom";
import type { ComponentType } from "react";
import { pages, officePages, type PageId } from "@/shared/config/routes";
import { RootLayout, type HeaderTool } from "@/app/layouts/RootLayout";
import { PageMount, type MountProps, NotFound } from "@/pages/PageMount";

function HomeRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: "/ru", search, hash }} replace />;
}

export function createRouter(Workbench?: ComponentType<MountProps>, SessionControl?: HeaderTool) {
  const route = (id: string, path: string) => ({
    id,
    path,
    element: <PageMount id={id as PageId} Workbench={Workbench} />,
  });
  return createBrowserRouter([
    {
      element: <RootLayout SessionControl={SessionControl} />,
      children: [
        { index: true, element: <HomeRedirect /> },
        ...Object.entries(pages).map(([id, path]) => route(id, path ? "/:lang/" + path : "/:lang")),
        ...Object.entries(officePages).map(([id, path]) => route(id, path)),
        { path: "*", element: <NotFound /> },
      ],
    },
  ]);
}
