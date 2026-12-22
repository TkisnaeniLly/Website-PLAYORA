import { api } from "./api";
import type { ApiSuccess } from "@/types/api";
import type {
  HargaGameResult,
  PromoPageResult,
  PromoQuery,
  TokoRingkas,
} from "@/types/harga";

export const BATAS_PROMO = 12;

/** Menyusun parameter query promo; nilai kosong dibuang agar URL bersih. */
export function buildPromoParams(query: PromoQuery): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (typeof query.minimalDiskon === "number" && query.minimalDiskon > 0) {
    params.minimalDiskon = Math.floor(query.minimalDiskon);
  }

  const toko = query.toko?.trim();
  if (toko) params.toko = toko;

  if (typeof query.maksHarga === "number" && Number.isFinite(query.maksHarga) && query.maksHarga > 0) {
    params.maksHarga = query.maksHarga;
  }

  if (typeof query.page === "number" && Number.isFinite(query.page) && query.page > 1) {
    params.page = Math.floor(query.page);
  }

  if (typeof query.limit === "number" && Number.isFinite(query.limit) && query.limit > 0) {
    params.limit = Math.floor(query.limit);
  }

  return params;
}

export async function getPromo(query: PromoQuery): Promise<PromoPageResult> {
  const response = await api.get<ApiSuccess<{ items: PromoPageResult["items"] }>>(
    "/games/meta/promo",
    { params: buildPromoParams(query) },
  );

  const meta = response.data.meta ?? { page: 1, limit: BATAS_PROMO, total: 0 };

  return {
    items: response.data.data.items,
    total: meta.total,
    page: meta.page,
    limit: meta.limit,
  };
}

export async function getToko(): Promise<TokoRingkas[]> {
  const response = await api.get<ApiSuccess<{ items: TokoRingkas[] }>>(
    "/games/meta/stores",
  );
  return response.data.data.items;
}

export async function getHargaGame(slug: string): Promise<HargaGameResult> {
  const response = await api.get<ApiSuccess<HargaGameResult>>(
    `/games/${encodeURIComponent(slug)}/prices`,
  );
  return response.data.data;
}

/**
 * Memformat harga untuk tampilan. Mata uang berasal dari data (saat ini USD),
 * bukan diasumsikan — supaya UI tidak salah label bila sumber berubah.
 */
export function formatHarga(nilai: string | number, mataUang = "USD", tagLocale = "id-ID"): string {
  const angka = typeof nilai === "string" ? Number(nilai) : nilai;
  if (!Number.isFinite(angka)) return "—";

  try {
    return new Intl.NumberFormat(tagLocale, {
      style: "currency",
      currency: mataUang,
      maximumFractionDigits: 2,
    }).format(angka);
  } catch {
    return `${mataUang} ${angka.toFixed(2)}`;
  }
}
