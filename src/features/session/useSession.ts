import { useQuery } from "@tanstack/react-query";
import type { Language } from "@/shared/config/routes";
import { api } from "@/services/api";
export function useSession(lang: Language) {
  return useQuery({
    queryKey: ["session", lang],
    queryFn: ({ signal }) => api.session(lang, signal),
    staleTime: Infinity,
  });
}
