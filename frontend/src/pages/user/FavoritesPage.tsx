import { Link } from "react-router-dom";
import { GameCard } from "@/components/ui/GameCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useFavorites } from "@/hooks/usePersonal";
import { extractApiError } from "@/lib/api";
import { useBahasa } from "@/app/bahasa";

export function FavoritesPage() {
  const { t } = useBahasa();
  const { data, isPending, isError, error, refetch } = useFavorites(true);
  const items = data?.items ?? [];

  return (
    <section className="playora-container py-6 sm:py-8" data-testid="halaman-favorit">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="pl-title">{t("favorit.judul")}</h1>
          <p className="mt-2 text-sm text-muted">{t("favorit.deskripsi")}</p>
        </div>

        <Link
          to="/games"
          className="rounded-[var(--radius-control)] border border-line bg-white px-3 py-2 text-xs font-semibold text-navy-800"
        >
          {t("favorit.jelajahi")}
        </Link>
      </header>

      <div className="mt-6">
        {isPending ? (
          <div data-testid="loading-state" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-[var(--radius-card)] bg-navy-100" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            pesan={error ? extractApiError(error).message : t("umum.gagal")}
            onRetry={() => void refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            judul={t("favorit.kosong_judul")}
            deskripsi={t("favorit.kosong_deskripsi")}
            aksi={{ label: t("favorit.jelajahi"), onClick: () => window.location.assign("/games") }}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <GameCard key={item.id} game={item.game} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
