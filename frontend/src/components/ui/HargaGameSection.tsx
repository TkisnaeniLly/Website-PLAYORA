import { useBahasa } from "@/app/bahasa";
import { BarisHarga } from "@/components/ui/Harga";
import { useHargaGame } from "@/hooks/useHarga";

/**
 * Bagian harga & promo untuk satu game.
 *
 * Menampilkan daftar harga per toko, menandai yang termurah, dan menonjolkan
 * promo aktif. Data dibaca dari database (tidak memanggil API eksternal saat
 * request), jadi bagian ini aman ditampilkan di halaman detail.
 */
export function HargaGameSection({ slug }: { slug: string }) {
  const { t, tagLocale } = useBahasa();
  const harga = useHargaGame(slug);

  // Tidak ditemukan (404) atau belum ada data → sembunyikan bagian sepenuhnya
  // agar halaman detail tidak menampilkan blok kosong yang mengganggu.
  if (harga.isError && !harga.data) return null;

  if (harga.isPending) {
    return (
      <section data-testid="harga-loading" className="space-y-2">
        <div className="h-5 w-32 animate-pulse rounded bg-[#1d1b36]" />
        <div className="h-12 animate-pulse rounded-xl bg-[#1d1b36]" />
        <div className="h-12 animate-pulse rounded-xl bg-[#1d1b36]" />
      </section>
    );
  }

  const data = harga.data;
  if (!data || data.offers.length === 0) {
    return (
      <section data-testid="harga-kosong">
        <h2 className="text-lg font-bold text-white">{t("harga.judul")}</h2>
        <p className="mt-3 text-sm text-navy-400">{t("harga.kosong")}</p>
      </section>
    );
  }

  const diperbarui = new Date(data.offers[0]!.fetchedAt).toLocaleDateString(tagLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section data-testid="harga-game">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white">{t("harga.judul")}</h2>
        <span
          className={[
            "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
            data.adaPromo ? "bg-[#16a34a] text-white" : "bg-navy-700 text-navy-200",
          ].join(" ")}
        >
          {data.adaPromo ? t("harga.ada_promo") : t("harga.tanpa_promo")}
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {data.offers.map((offer) => (
          <li key={offer.id}>
            <BarisHarga offer={offer} termurah={offer.id === data.termurah?.id} />
          </li>
        ))}
      </ul>

      <p className="mt-2 text-[11px] text-navy-400">
        {t("harga.mata_uang")} · {t("harga.diperbarui", { tanggal: diperbarui })}
      </p>
    </section>
  );
}
