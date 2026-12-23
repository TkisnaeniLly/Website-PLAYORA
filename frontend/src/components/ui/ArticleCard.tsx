import { Link } from "react-router-dom";
import { articlePath } from "@/lib/articles";
import { useBahasa } from "@/app/bahasa";
import { KUNCI_KATEGORI_ARTIKEL } from "@/lib/i18n";
import { ambilGambarArtikel } from "@/lib/assets";
import type { ArticleListItem } from "@/types/articles";

export function ArticleCard({
  article,
  variant = "standar",
}: {
  article: ArticleListItem;
  variant?: "standar" | "kompak";
}) {
  const { t, tagLocale } = useBahasa();
  const tujuan = articlePath(article.category, article.slug);
  const kompak = variant === "kompak";
  const labelKategori = t(KUNCI_KATEGORI_ARTIKEL[article.category]);
  const gambar = ambilGambarArtikel(article);

  function formatTanggal(nilai: string | null): string {
    if (!nilai) return t("artikel.belum_terbit");
    return new Date(nilai).toLocaleDateString(tagLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <article
      data-testid="kartu-artikel"
      data-variant={variant}
      className={[
        "group h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#1c203e] to-[#111528] transition-all hover:border-[#7845e9]",
        kompak ? "hover:-translate-y-0.5" : "hover:-translate-y-1",
      ].join(" ")}
    >
      <Link to={tujuan} className="flex h-full flex-col focus:outline-none">
        <div
          className={[
            "overflow-hidden bg-[#1a1d38]",
            kompak ? "aspect-[16/10]" : "aspect-[16/9]",
          ].join(" ")}
        >
          {gambar ? (
            <img
              src={gambar}
              alt={article.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              aria-hidden="true"
              className={[
                "flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a2450] to-[#15152a] font-bold uppercase tracking-widest text-navy-300",
                kompak ? "text-[10px]" : "text-xs",
              ].join(" ")}
            >
              {labelKategori}
            </div>
          )}
        </div>

        <div
          className={[
            "flex flex-1 flex-col",
            kompak ? "gap-1.5 p-3" : "gap-2 p-4",
          ].join(" ")}
        >
          <span
            className={[
              "font-bold uppercase tracking-wide text-accent-pink",
              kompak ? "text-[10px]" : "text-[11px]",
            ].join(" ")}
          >
            {labelKategori}
          </span>

          <h3
            className={[
              "line-clamp-2 font-semibold leading-snug text-white group-hover:text-[#c9b8ff]",
              kompak ? "text-[13px]" : "text-sm",
            ].join(" ")}
          >
            {article.title}
          </h3>

          {!kompak && article.excerpt ? (
            <p className="line-clamp-2 text-xs leading-relaxed text-navy-400">
              {article.excerpt}
            </p>
          ) : null}

          <div
            className={[
              "mt-auto text-navy-400",
              kompak ? "pt-1.5 text-[10px]" : "pt-2 text-[11px]",
            ].join(" ")}
          >
            <span>{formatTanggal(article.publishedAt)}</span>
            <span aria-hidden="true"> · </span>
            <span>{article.author.name}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
