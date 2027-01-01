import { RouterProvider } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { rememberPrivateNavigation } from "./router/privateEntry";
import { Providers } from "./providers/Providers";
import { router } from "./router";

function SiteRouter() {
  const client = useQueryClient();
  useIsomorphicLayoutEffect(
    () => router.subscribe((state) => rememberPrivateNavigation(client, state)),
    [client],
  );
  return <RouterProvider router={router} />;
}

export default function App() {
  return (
    <Providers>
      <SiteRouter />
    </Providers>
  );
}
