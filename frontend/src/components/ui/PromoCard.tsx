import { Link } from "react-router-dom";
import { useBahasa } from "@/app/bahasa";
import { LencanaDiskon } from "@/components/ui/Harga";
import { formatHarga } from "@/lib/harga";
import type { PromoItem } from "@/types/harga";

/** Kartu promo: sampul game, judul, toko, harga diskon, dan tautan ke detail. */
export function PromoCard({ promo }: { promo: PromoItem }) {
  const { t, tagLocale } = useBahasa();

  const harga = formatHarga(promo.price, promo.currency, tagLocale);
  const normal = formatHarga(promo.normalPrice, promo.currency, tagLocale);

  return (
    <article
      data-testid="kartu-promo"
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#1c203e] to-[#111528] transition-all hover:-translate-y-1 hover:border-[#7845e9]"
    >
      <Link to={`/games/${promo.game.slug}`} className="block focus:outline-none">
        <div className="relative h-[130px] overflow-hidden bg-[#1a1d38]">
          {promo.game.coverImageUrl ? (
            <img
              src={promo.game.coverImageUrl}
              alt={promo.game.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a2450] to-[#15152a] text-2xl font-black text-navy-200"
            >
              {promo.game.title.slice(0, 2).toUpperCase()}
            </div>
          )}

          <span className="absolute left-2 top-2">
            <LencanaDiskon persen={promo.savingsPercent} />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link
          to={`/games/${promo.game.slug}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-white hover:text-[#c9b8ff]"
        >
          {promo.game.title}
        </Link>

        <p className="text-[11px] text-navy-400">
          {t("promo.di_toko", { toko: promo.store.name })}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <span className="block text-base font-extrabold text-white">{harga}</span>
            {promo.isOnSale ? (
              <span className="block text-[11px] text-navy-400 line-through">{normal}</span>
            ) : null}
          </div>

          {promo.dealUrl ? (
            <a
              href={promo.dealUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pl-btn !px-3 !py-1.5 !text-xs"
            >
              {t("harga.ke_toko")}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
