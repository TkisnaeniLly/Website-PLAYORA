import { useQuery } from "@tanstack/react-query";
import { getArticleDetail, getArticleFilters, getArticles } from "@/lib/articles";
import { useBahasa } from "@/app/bahasa";
import type { ArticlesQuery, ArticleType } from "@/types/articles";

/** Daftar artikel dengan konten mengikuti bahasa aktif. */
export function useArticles(query: ArticlesQuery) {
  const { locale } = useBahasa();
  const permintaan = { ...query, lang: locale };

  return useQuery({
    queryKey: ["articles", permintaan],
    queryFn: () => getArticles(permintaan),
    placeholderData: (sebelumnya) => sebelumnya,
  });
}

export function useArticleFilters() {
  return useQuery({
    queryKey: ["articles", "filters"],
    queryFn: getArticleFilters,
    staleTime: 5 * 60_000,
  });
}

export function useArticleDetail(slug: string | undefined, tipe: ArticleType) {
  const { locale } = useBahasa();

  return useQuery({
    queryKey: ["articles", "detail", tipe, slug, locale],
    queryFn: () => getArticleDetail(slug as string, tipe, locale),
    enabled: typeof slug === "string" && slug.length > 0,
    retry: false,
  });
}
