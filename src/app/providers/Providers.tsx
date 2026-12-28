import type { ProvidersProps } from "./types";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { queryDefaults } from "@/shared/config/runtime/queries";
export function Providers({ children }: ProvidersProps) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: queryDefaults },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
