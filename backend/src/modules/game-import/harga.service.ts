/**
 * Harga & promo game (data dari CheapShark, tersimpan di `game_offers`).
 *
 * Publik: hanya membaca database — tidak memanggil API eksternal saat request,
 * sehingga halaman tetap cepat dan tetap hidup walau CheapShark sedang down.
 */
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";

const PILIHAN_OFFER = {
  id: true,
  price: true,
  normalPrice: true,
  savingsPercent: true,
  isOnSale: true,
  currency: true,
  dealUrl: true,
  lastChangedAt: true,
  fetchedAt: true,
  store: { select: { id: true, name: true } },
} as const;

export interface PromoItem {
  id: string;
  price: string;
  normalPrice: string;
  savingsPercent: number;
  isOnSale: boolean;
  currency: string;
  dealUrl: string | null;
  lastChangedAt: Date | null;
  fetchedAt: Date;
  store: { id: string; name: string };
  game: { id: string; title: string; slug: string; coverImageUrl: string | null };
}

export interface DaftarPromoQuery {
  page: number;
  limit: number;
  minimalDiskon?: number;
  toko?: string;
  maksHarga?: number;
}

/** Daftar promo terbaik lintas game, diurutkan dari diskon terbesar. */
export async function daftarPromo(query: DaftarPromoQuery): Promise<{
  items: PromoItem[];
  total: number;
  page: number;
  limit: number;
}> {
  const where = {
    isOnSale: true,
    savingsPercent: { gte: query.minimalDiskon ?? 1 },
    ...(query.toko ? { store: { name: query.toko } } : {}),
    ...(query.maksHarga !== undefined ? { price: { lte: query.maksHarga } } : {}),
  };

  const skip = (query.page - 1) * query.limit;

  const [total, baris] = await prisma.$transaction([
    prisma.gameOffer.count({ where }),
    prisma.gameOffer.findMany({
      where,
      orderBy: [{ savingsPercent: "desc" }, { price: "asc" }],
      skip,
      take: query.limit,
      select: {
        ...PILIHAN_OFFER,
        game: { select: { id: true, title: true, slug: true, coverImageUrl: true } },
      },
    }),
  ]);

  return {
    items: baris as unknown as PromoItem[],
    total,
    page: query.page,
    limit: query.limit,
  };
}

/** Semua harga yang diketahui untuk satu game (satu baris per toko). */
export async function hargaGame(slug: string) {
  const game = await prisma.game.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { id: true, title: true, slug: true, coverImageUrl: true },
  });

  if (!game) throw ApiError.notFound("Game tidak ditemukan.");

  const offers = await prisma.gameOffer.findMany({
    where: { gameId: game.id },
    orderBy: [{ price: "asc" }],
    select: PILIHAN_OFFER,
  });

  const termurah = offers[0] ?? null;
  const adaPromo = offers.some((o) => o.isOnSale);

  return {
    game,
    offers,
    termurah,
    adaPromo,
    // Keterangan penting untuk UI: harga dalam USD, bukan Rupiah.
    mataUang: "USD",
  };
}

/** Daftar toko aktif untuk filter. */
export async function daftarToko() {
  return prisma.store.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}
