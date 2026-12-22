import { Link } from "react-router-dom";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useBookmarks } from "@/hooks/usePersonal";
import { extractApiError } from "@/lib/api";
import { useBahasa } from "@/app/bahasa";

export function BookmarksPage() {
  const { t } = useBahasa();
  const { data, isPending, isError, error, refetch } = useBookmarks(true);
  const items = data?.items ?? [];

  return (
    <section className="playora-container py-6 sm:py-8" data-testid="halaman-simpanan">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="pl-title">{t("simpanan.judul")}</h1>
          <p className="mt-2 text-sm text-muted">{t("simpanan.deskripsi")}</p>
        </div>

        <Link
          to="/news"
          className="rounded-[var(--radius-control)] border border-line bg-white px-3 py-2 text-xs font-semibold text-navy-800"
        >
          {t("simpanan.baca_berita")}
        </Link>
      </header>

      <div className="mt-6">
        {isPending ? (
          <div
            data-testid="loading-state"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-[var(--radius-card)] bg-navy-100"
              />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            pesan={error ? extractApiError(error).message : t("umum.gagal")}
            onRetry={() => void refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            judul={t("simpanan.kosong_judul")}
            deskripsi={t("simpanan.kosong_deskripsi")}
            aksi={{ label: t("simpanan.baca_berita"), onClick: () => window.location.assign("/news") }}
          />
        ) : (
          <ul
            data-testid="grid-simpanan"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
          >
            {items.map((item) => (
              <li key={item.id}>
                <ArticleCard article={item.article} variant="kompak" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
