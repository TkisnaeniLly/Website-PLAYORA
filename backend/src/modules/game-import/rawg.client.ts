/**
 * Klien RAWG — sumber metadata katalog game.
 *
 * RAWG dipakai HANYA untuk katalog (judul, genre, developer, publisher,
 * tanggal rilis, platform, cover). Harga/promo TIDAK diambil dari sini.
 *
 * Dokumentasi: https://api.rawg.io/docs/
 * Butuh API key gratis dari https://rawg.io/apidocs (kuota ±20.000/bulan).
 */
import { ApiError } from "../../utils/ApiError";

const BASE_URL = "https://api.rawg.io/api";
const USER_AGENT = "PlayoraImport/1.0";
const TIMEOUT_MS = 20_000;

export interface RawgGame {
  id: number;
  slug: string;
  name: string;
  released: string | null;
  background_image: string | null;
  rating: number;
  metacritic: number | null;
  genres: { id: number; name: string; slug: string }[];
  platforms: { platform: { id: number; name: string; slug: string } }[];
  developers?: { id: number; name: string; slug: string }[];
  publishers?: { id: number; name: string; slug: string }[];
  description_raw?: string;
  website?: string;
}

interface RawgListResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function rawgTerkonfigurasi(): boolean {
  return Boolean(process.env.RAWG_API_KEY && process.env.RAWG_API_KEY.trim().length > 0);
}

function apiKey(): string {
  const key = (process.env.RAWG_API_KEY ?? "").trim();
  if (!key) {
    throw ApiError.badRequest(
      "RAWG_API_KEY belum diisi. Daftarkan API key gratis di https://rawg.io/apidocs lalu tambahkan ke backend/.env",
    );
  }
  return key;
}

async function minta<T>(path: string, params: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("key", apiKey());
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
    throw ApiError.internal("Gagal menghubungi RAWG. Periksa koneksi internet server.");
  }

  if (respons.status === 401) {
    throw ApiError.badRequest("RAWG menolak API key. Periksa nilai RAWG_API_KEY di backend/.env.");
  }
  if (respons.status === 429) {
    throw ApiError.badRequest("Kuota RAWG habis atau terlalu banyak permintaan. Coba lagi nanti.");
  }
  if (!respons.ok) {
    throw ApiError.internal(`RAWG mengembalikan HTTP ${respons.status}.`);
  }

  return (await respons.json()) as T;
}

/** Mengambil daftar game populer/metacritic terbaik sebagai sumber impor. */
export async function ambilDaftarGame(opsi: {
  jumlah: number;
  halaman?: number;
  urutkan?: string;
}): Promise<RawgGame[]> {
  const data = await minta<RawgListResponse<RawgGame>>("/games", {
    page_size: Math.min(opsi.jumlah, 40),
    page: opsi.halaman ?? 1,
    ordering: opsi.urutkan ?? "-added",
  });
  return data.results ?? [];
}

/** Mengambil detail satu game, termasuk developer/publisher & deskripsi. */
export async function ambilDetailGame(idAtauSlug: string | number): Promise<RawgGame> {
  return minta<RawgGame>(`/games/${idAtauSlug}`, {});
}
