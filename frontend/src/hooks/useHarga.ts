import { useQuery } from "@tanstack/react-query";
import { getHargaGame, getPromo, getToko } from "@/lib/harga";
import type { PromoQuery } from "@/types/harga";

export function usePromo(query: PromoQuery) {
  return useQuery({
    queryKey: ["promo", query],
    queryFn: () => getPromo(query),
    placeholderData: (sebelumnya) => sebelumnya,
  });
}

export function useToko() {
  return useQuery({
    queryKey: ["promo", "toko"],
    queryFn: getToko,
    staleTime: 10 * 60_000,
  });
}

export function useHargaGame(slug: string | undefined) {
  return useQuery({
    queryKey: ["harga", slug],
    queryFn: () => getHargaGame(slug as string),
    enabled: typeof slug === "string" && slug.length > 0,
    retry: false,
  });
}
