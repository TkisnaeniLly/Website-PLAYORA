export interface TokoRingkas {
  id: string;
  name: string;
}

export interface GameRingkas {
  id: string;
  title: string;
  slug: string;
  coverImageUrl: string | null;
}

export interface PenawaranHarga {
  id: string;
  price: string;
  normalPrice: string;
  savingsPercent: number;
  isOnSale: boolean;
  currency: string;
  dealUrl: string | null;
  lastChangedAt: string | null;
  fetchedAt: string;
  store: TokoRingkas;
}

/** Satu baris promo lintas game. */
export interface PromoItem extends PenawaranHarga {
  game: GameRingkas;
}

export interface PromoQuery {
  page?: number;
  limit?: number;
  minimalDiskon?: number;
  toko?: string;
  maksHarga?: number;
}

export interface PromoPageResult {
  items: PromoItem[];
  total: number;
  page: number;
  limit: number;
}

/** Hasil GET /games/:slug/prices */
export interface HargaGameResult {
  game: GameRingkas;
  offers: PenawaranHarga[];
  termurah: PenawaranHarga | null;
  adaPromo: boolean;
  /** Selalu "USD" saat ini — harga tidak dikonversi ke Rupiah. */
  mataUang: string;
}
