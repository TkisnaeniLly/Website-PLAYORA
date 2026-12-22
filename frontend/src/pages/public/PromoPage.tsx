import { useSearchParams } from "react-router-dom";
import { PromoCard } from "@/components/ui/PromoCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { usePromo, useToko } from "@/hooks/useHarga";
import { extractApiError } from "@/lib/api";
import { BATAS_PROMO } from "@/lib/harga";
import { hitungTotalHalaman } from "@/lib/games";
import { useBahasa } from "@/app/bahasa";

const PILIHAN_DISKON = [0, 10, 25, 50, 75];

export function PromoPage() {
  const { t } = useBahasa();
  const [searchParams, setSearchParams] = useSearchParams();

  const toko = searchParams.get("toko") ?? "";
  const minimalDiskon = Number.parseInt(searchParams.get("minimalDiskon") ?? "0", 10) || 0;
  const maksHargaMentah = Number.parseFloat(searchParams.get("maksHarga") ?? "");
  const maksHarga = Number.isFinite(maksHargaMentah) && maksHargaMentah > 0 ? maksHargaMentah : undefined;
  const pageMentah = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(pageMentah) && pageMentah > 0 ? pageMentah : 1;

  const promo = usePromo({
    toko,
    minimalDiskon: minimalDiskon || undefined,
    maksHarga,
    page,
    limit: BATAS_PROMO,
  });
  const daftarToko = useToko();

  function ubah(nilai: Record<string, string | undefined>) {
    setSearchParams(
      (sebelumnya) => {
        const berikut = new URLSearchParams(sebelumnya);
        for (const [kunci, isi] of Object.entries(nilai)) {
          if (isi) berikut.set(kunci, isi);
          else berikut.delete(kunci);
        }
        berikut.delete("page");
        return berikut;
      },
      { replace: true },
    );
  }

  function ubahHalaman(baru: number) {
    setSearchParams(
      (sebelumnya) => {
        const berikut = new URLSearchParams(sebelumnya);
        if (baru <= 1) berikut.delete("page");
        else berikut.set("page", String(baru));
        return berikut;
      },
      { replace: true },
    );
  }

  function bersihkanFilter() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  const adaFilter = Boolean(toko || minimalDiskon || maksHarga);
  const totalHalaman = promo.data ? hitungTotalHalaman(promo.data.total, promo.data.limit) : 1;

  return (
    <section className="playora-container py-6 sm:py-8">
      <header>
        <span className="pl-eyebrow">{t("promo.eyebrow")}</span>
        <h1 className="pl-title mt-3">{t("promo.judul")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-navy-400">{t("promo.deskripsi")}</p>
        <p className="mt-1 text-[11px] text-navy-400">{t("promo.catatan_mata_uang")}</p>
      </header>

      <div className="mt-6 grid gap-3 rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#171a34] to-[#111528] p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="filter-toko" className="mb-1.5 block text-sm font-medium text-navy-200">
            {t("promo.filter_toko")}
          </label>
          <select
            id="filter-toko"
            data-testid="filter-toko"
            value={toko}
            onChange={(e) => ubah({ toko: e.target.value || undefined })}
            className="pl-input"
          >
            <option value="">{t("promo.semua_toko")}</option>
            {(daftarToko.data ?? []).map((tokoItem) => (
              <option key={tokoItem.id} value={tokoItem.name}>
                {tokoItem.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-diskon" className="mb-1.5 block text-sm font-medium text-navy-200">
            {t("promo.filter_diskon")}
          </label>
          <select
            id="filter-diskon"
            data-testid="filter-diskon"
            value={minimalDiskon}
            onChange={(e) =>
              ubah({ minimalDiskon: e.target.value === "0" ? undefined : e.target.value })
            }
            className="pl-input"
          >
            {PILIHAN_DISKON.map((persen) => (
              <option key={persen} value={persen}>
                {persen === 0 ? t("promo.semua_diskon") : t("promo.diskon_min", { persen })}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-harga" className="mb-1.5 block text-sm font-medium text-navy-200">
            {t("promo.filter_harga")}
          </label>
          <input
            id="filter-harga"
            data-testid="filter-harga"
            type="number"
            min={0}
            inputMode="decimal"
            placeholder={t("promo.harga_placeholder")}
            value={maksHarga ?? ""}
            onChange={(e) => ubah({ maksHarga: e.target.value || undefined })}
            className="pl-input"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-navy-400" data-testid="jumlah-promo">
          {promo.data
            ? t("promo.jumlah", { jumlah: promo.data.total })
            : t("promo.memuat")}
        </p>

        {adaFilter ? (
          <button type="button" onClick={bersihkanFilter} className="pl-link">
            {t("promo.hapus_filter")}
          </button>
        ) : null}
      </div>

      <div className="mt-5">
        {promo.isPending ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-[230px] animate-pulse rounded-[var(--radius-card)] border border-line bg-[#1d1b36]"
              />
            ))}
          </div>
        ) : promo.isError ? (
          <ErrorState
            pesan={extractApiError(promo.error).message}
            onRetry={() => void promo.refetch()}
          />
        ) : promo.data && promo.data.items.length === 0 ? (
          <EmptyState
            judul={t("promo.kosong_judul")}
            deskripsi={
              adaFilter ? t("promo.kosong_filter") : t("promo.kosong_umum")
            }
            aksi={adaFilter ? { label: t("promo.hapus_filter"), onClick: bersihkanFilter } : undefined}
          />
        ) : (
          <ul
            data-testid="promo-grid"
            className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          >
            {(promo.data?.items ?? []).map((item) => (
              <li key={item.id}>
                <PromoCard promo={item} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Pagination page={page} totalPages={totalHalaman} onChange={ubahHalaman} />
    </section>
  );
}
