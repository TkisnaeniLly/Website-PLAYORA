/**
 * Klien CheapShark — sumber harga & promo game.
 *
 * CheapShark TIDAK butuh API key, tetapi WAJIB mengirim User-Agent yang
 * deskriptif. Dokumentasi: https://apidocs.cheapshark.com/
 *
 * Catatan: semua harga dalam USD. Kurs tidak dikonversi.
 */
import { ApiError } from "../../utils/ApiError";

const BASE_URL = "https://www.cheapshark.com/api/1.0";
const USER_AGENT = "PlayoraImport/1.0";
const TIMEOUT_MS = 20_000;

export interface CheapSharkDeal {
  internalName: string;
  title: string;
  dealID: string;
  storeID: string;
  gameID: string;
  salePrice: string;
  normalPrice: string;
  isOnSale: string;
  savings: string;
  metacriticScore: string;
  steamAppID: string | null;
  releaseDate: number | null;
  lastChange: number | null;
  dealRating: string;
  thumb: string | null;
}

export interface CheapSharkStore {
  storeID: string;
  storeName: string;
  isActive: number;
}

/** Baris dari `/games?title=` — hanya berisi ID deal termurah, bukan harga. */
export interface CheapSharkGame {
  gameID: string;
  steamAppID: string | null;
  cheapest: string;
  cheapestDealID: string;
  external: string;
  internalName: string;
  thumb: string | null;
}

/** Detail satu deal dari `/deals?id=` (harga lengkap + info toko). */
export interface CheapSharkDealDetail {
  gameInfo: {
    storeID: string;
    gameID: string;
    name: string;
    steamAppID: string | null;
    salePrice: string;
    retailPrice: string;
    steamRatingText: string;
    steamRatingPercent: string;
    metacriticScore: string;
    releaseDate: number | null;
    thumb: string | null;
  };
  cheaperStores: unknown[];
  cheapestPrice: { price: string; date: number };
}

async function minta<T>(path: string, params: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  for (const [kunci, nilai] of Object.entries(params)) {
    if (nilai !== undefined && nilai !== "") url.searchParams.set(kunci, String(nilai));
  }

  let respons: Response;
  try {
    respons = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw ApiError.internal("Gagal menghubungi CheapShark. Periksa koneksi internet server.");
  }

  if (respons.status === 429) {
    throw ApiError.badRequest("CheapShark membatasi permintaan. Coba lagi beberapa saat lagi.");
  }

  // CheapShark membalas 404 untuk deal yang sudah kedaluwarsa — bukan error server.
  if (respons.status === 404) {
    throw ApiError.notFound("Data harga tidak ditemukan di CheapShark (deal mungkin sudah berakhir).");
  }

  if (!respons.ok) {
    throw ApiError.internal(`CheapShark mengembalikan HTTP ${respons.status}.`);
  }

  return (await respons.json()) as T;
}

/** Daftar toko digital (Steam, GOG, Epic, ...). */
export async function ambilDaftarToko(): Promise<CheapSharkStore[]> {
  return minta<CheapSharkStore[]>("/stores", {});
}

/**
 * Promo terbaik saat ini.
 * `tokoId` kosong berarti semua toko.
 */
export async function ambilPromo(opsi: {
  jumlah: number;
  halaman?: number;
  tokoId?: string;
  maksHarga?: number;
  minimalDiskon?: number;
  urutkan?: "Deal Rating" | "Price" | "Savings" | "Recent";
}): Promise<CheapSharkDeal[]> {
  return minta<CheapSharkDeal[]>("/deals", {
    pageSize: Math.min(opsi.jumlah, 60),
    pageNumber: opsi.halaman ?? 0,
    storeID: opsi.tokoId,
    upperPrice: opsi.maksHarga,
    lowerPrice: 0,
    onSale: 1,
    sortBy: opsi.urutkan ?? "Deal Rating",
  });
}

/** Harga terkini sebuah game di semua toko berdasarkan judul. */
export async function ambilHargaGame(judul: string): Promise<CheapSharkGame[]> {
  return minta<CheapSharkGame[]>("/games", {
    title: judul,
    exact: 0,
    limit: 20,
  });
}

/**
 * Detail lengkap satu deal (harga, harga normal, diskon, toko).
 * Dipakai karena `/games` hanya mengembalikan `cheapestDealID`, bukan harga.
 *
 * PENTING: `dealID` dari CheapShark SUDAH berupa string URL-encoded
 * (mis. `0yH%2B27fn...`). Harus di-decode dulu, kalau tidak URLSearchParams
 * akan meng-encode ulang `%` menjadi `%25` dan server membalas 404.
 */
export async function ambilDetailDeal(dealId: string): Promise<CheapSharkDealDetail> {
  const mentah = decodeURIComponent(dealId);
  return minta<CheapSharkDealDetail>("/deals", { id: mentah });
}
