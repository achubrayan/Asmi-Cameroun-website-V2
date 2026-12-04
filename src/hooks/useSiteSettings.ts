import { trpc } from "@/providers/trpc";

export function useSiteSettings() {
  const query = trpc.public.settings.useQuery(undefined, { staleTime: 60_000, retry: 1 });
  return { settings: query.data ?? {}, loading: query.isLoading };
}

export function safeExternalUrl(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : fallback;
  } catch { return fallback; }
}
