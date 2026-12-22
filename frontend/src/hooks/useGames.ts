import { useQuery } from "@tanstack/react-query";
import { getGames, getGameFilters, getGameDetail } from "@/lib/games";
import { useBahasa } from "@/app/bahasa";
import type { GamesQuery } from "@/types/games";

/**
 * Daftar game. Bahasa konten diambil dari `BahasaProvider`, sehingga daftar
 * otomatis dimuat ulang ketika pengguna mengganti bahasa.
 */
export function useGames(query: GamesQuery, aktif = true) {
  const { locale } = useBahasa();
  const permintaan = { ...query, lang: locale };

  return useQuery({
    queryKey: ["games", permintaan],
    queryFn: () => getGames(permintaan),
    enabled: aktif,
    placeholderData: (sebelumnya) => sebelumnya,
  });
}

export function useGameFilters() {
  return useQuery({
    queryKey: ["games", "filters"],
    queryFn: getGameFilters,
    staleTime: 5 * 60_000,
  });
}

export function useGameDetail(slug: string | undefined) {
  const { locale } = useBahasa();

  return useQuery({
    queryKey: ["games", "detail", slug, locale],
    queryFn: () => getGameDetail(slug as string, locale),
    enabled: typeof slug === "string" && slug.length > 0,
    retry: false,
  });
}
