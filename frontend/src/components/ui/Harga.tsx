import { useBahasa } from "@/app/bahasa";
import { formatHarga } from "@/lib/harga";
import type { PenawaranHarga } from "@/types/harga";

/** Lencana diskon (mis. −25%). Disembunyikan bila tidak sedang diskon. */
export function LencanaDiskon({ persen }: { persen: number }) {
  if (!persen || persen <= 0) return null;

  return (
    <span
      data-testid="lencana-diskon"
      className="rounded-md bg-[#16a34a] px-2 py-0.5 text-[11px] font-bold text-white"
    >
      −{Math.round(persen)}%
    </span>
  );
}

/**
 * Satu baris harga dari sebuah toko: nama toko, harga jual, harga normal
 * (dicoret bila diskon), dan tautan ke toko.
 */
export function BarisHarga({
  offer,
  termurah = false,
}: {
  offer: PenawaranHarga;
  termurah?: boolean;
}) {
  const { t, tagLocale } = useBahasa();

  const harga = formatHarga(offer.price, offer.currency, tagLocale);
  const normal = formatHarga(offer.normalPrice, offer.currency, tagLocale);
  const diskon = offer.isOnSale && offer.savingsPercent > 0;

  return (
    <div
      data-testid="baris-harga"
      className={[
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5",
        termurah ? "border-[#16a34a]/60 bg-[#132a1f]" : "border-line bg-[#1a1d38]",
      ].join(" ")}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-sm font-semibold text-white">{offer.store.name}</span>
        {termurah ? (
          <span className="rounded-md bg-[#16a34a] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {t("harga.termurah")}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <span className="block text-sm font-bold text-white">{harga}</span>
          {diskon ? (
            <span className="block text-[11px] text-navy-400 line-through">{normal}</span>
          ) : null}
        </div>

        <LencanaDiskon persen={diskon ? offer.savingsPercent : 0} />

        {offer.dealUrl ? (
          <a
            href={offer.dealUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pl-btn !px-3 !py-1.5 !text-xs"
          >
            {t("harga.ke_toko")}
          </a>
        ) : null}
      </div>
    </div>
  );
}
