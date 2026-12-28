import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { matchRoutes, type RouteObject } from "react-router-dom";
import type { RenderDocument } from "./types";
import type { Connect, Plugin } from "vite";
import { parseLocale } from "../src/shared/config/locale.ts";
import { devPaths, LOCALE_PATH, pages } from "../src/shared/config/routes.ts";
import { API_PREFIX } from "../src/shared/config/runtime/api.ts";
import { resolvePageContext } from "../src/shared/navigation/pageContext.ts";
import { sectionHomes } from "../src/shared/navigation/sections.ts";

const productRoutes = Object.entries(pages).map(([id, path]) => ({ id, path }));
const demoRoutes = [
  {
    path: devPaths.root,
    children: [{ index: true }, { path: devPaths.ui }, { path: devPaths.mocks }],
  },
  ...Object.values(sectionHomes).map((id) => ({
    path: [pages[id], devPaths.example].filter(Boolean).join("/"),
  })),
];

const production: RouteObject[] = [{ path: LOCALE_PATH, children: productRoutes }];
const withTools: RouteObject[] = [
  { path: LOCALE_PATH, children: [...productRoutes, ...demoRoutes] },
];

// A new document starts a fresh, anonymous mock session. SPA navigation is checked in PageBoundary.
function publicDocument(pathname: string, demo: boolean) {
  if (pathname === "/" || pathname === "/index.html") return true;
  const match = matchRoutes(demo ? withTools : production, pathname)?.at(-1);
  if (!match || !parseLocale(match.params.country, match.params.lang)) return false;
  const id = match.route.id;
  if (!id) return demo && match.route.path !== LOCALE_PATH;
  const page = resolvePageContext([{ id, handle: undefined, params: match.params }]);
  return page.id !== null && page.access === "public";
}

export function documentStatus(demo: boolean): Plugin {
  function fallback(html: RenderDocument): Connect.NextHandleFunction {
    return async (req, res, next) => {
      // Run after Vite's static files and HTML fallback, before its default 200 response.
      if (req.url !== "/index.html" || !req.originalUrl) return next();
      const path = req.originalUrl.split("?")[0];
      if (!path || path.startsWith(API_PREFIX) || publicDocument(path, demo)) return next();
      try {
        const body = await html(req.originalUrl);
        res.writeHead(404, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(req.method === "HEAD" ? undefined : body);
      } catch (error) {
        next(error);
      }
    };
  }
  return {
    name: "vezdom:document-status",
    configureServer(server) {
      const file = resolve(server.config.root, "index.html");
      return () => {
        server.middlewares.use(
          fallback(async (url) =>
            server.transformIndexHtml("/index.html", await readFile(file, "utf8"), url),
          ),
        );
      };
    },
    configurePreviewServer(server) {
      const file = resolve(server.config.root, server.config.build.outDir, "index.html");
      return () => {
        server.middlewares.use(fallback(() => readFile(file, "utf8")));
      };
    },
  };
}
