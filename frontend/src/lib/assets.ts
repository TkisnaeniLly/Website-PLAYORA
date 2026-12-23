/**
 * Pemetaan aset gambar statis PLAYORA di `frontend/public/images/`.
 *
 * Berkas-berkas ini dipakai sebagai lapisan fallback ketika data dari API
 * belum memiliki URL gambar (mis. `thumbnailUrl` / `coverImageUrl` masih null),
 * sehingga tampilan tetap konsisten tanpa gambar rusak.
 */

/** Banner hero beranda berdasarkan slug game. */
export const BANNER_GAME: Record<string, string> = {
  "mobile-legends-bang-bang": "/images/banner/banner-mobile-legends.jpg",
  valorant: "/images/banner/banner-valorant.jpg",
  "genshin-impact": "/images/banner/banner-genshin-impact.jpg",
  "ea-sports-fc-26": "/images/banner/banner-ea-sports-fc-26.jpg",
  "elden-ring": "/images/banner/banner-elden-ring.jpg",
};

/** Ikon/sampul game berdasarkan slug game. */
export const IKON_GAME: Record<string, string> = {
  "mobile-legends-bang-bang": "/images/icons/mobile-legends.jpg",
  valorant: "/images/icons/valorant.jpg",
  "genshin-impact": "/images/icons/genshin-impact.jpg",
  "ea-sports-fc-26": "/images/icons/ea-sports-fc-26.jpg",
  "zelda-tears-of-the-kingdom": "/images/icons/zelda-tears-of-the-kingdom.jpg",
  "elden-ring": "/images/icons/elden-ring.jpg",
};

/** Poster berita & panduan berdasarkan slug artikel. */
export const POSTER_ARTIKEL: Record<string, string> = {
  "jadwal-turnamen-esports-nasional-kuartal-pertama-2027":
    "/images/berita/poster-jadwal-turnamen-esports.jpeg",
  "pembaruan-musim-baru-mobile-legends":
    "/images/berita/poster-pembaruan-mobile-legends.jpeg",
  "lima-tips-meningkatkan-akurasi-aim-valorant":
    "/images/panduan/panduan-tips-aim-valorant.jpeg",
  "panduan-memulai-genshin-impact":
    "/images/panduan/panduan-memulai-genshin-impact.jpeg",
  "analisis-meta-turnamen-elden-ring-komunitas":
    "/images/berita/poster-analisis-elden-ring.jpeg",
  "komunitas-lokal-gelar-turnamen-amal-pendidikan":
    "/images/berita/poster-turnamen-amal-pendidikan.jpeg",
};

type GameGambar = { slug?: string | null; coverImageUrl?: string | null } | null | undefined;
type ArtikelGambar = { slug?: string | null; thumbnailUrl?: string | null } | null | undefined;

/** Banner hero: utamakan banner lokal, lalu URL sampul database, lalu ikon lokal. */
export function ambilBannerGame(game: GameGambar): string | null {
  if (!game) return null;
  return (
    (game.slug ? BANNER_GAME[game.slug] : undefined) ||
    game.coverImageUrl ||
    (game.slug ? IKON_GAME[game.slug] : undefined) ||
    null
  );
}

/** Ikon game: utamakan URL sampul database, lalu ikon lokal sebagai fallback. */
export function ambilIkonGame(game: GameGambar): string | null {
  if (!game) return null;
  return (
    game.coverImageUrl ||
    (game.slug ? IKON_GAME[game.slug] : undefined) ||
    null
  );
}

/** Thumbnail artikel: utamakan URL database, lalu poster lokal berdasarkan slug. */
export function ambilGambarArtikel(artikel: ArtikelGambar): string | null {
  if (!artikel) return null;
  return (
    artikel.thumbnailUrl ||
    (artikel.slug ? POSTER_ARTIKEL[artikel.slug] : undefined) ||
    null
  );
}
