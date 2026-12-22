import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  kamus,
  LOCALE_BAWAAN,
  LOCALES,
  TAG_LOCALE,
  type KunciTerjemahan,
  type Locale,
} from "@/lib/i18n";

const KUNCI_SIMPAN = "playora.locale";

/**
 * Membaca bahasa tersimpan. Aman dipanggil di SSR/jsdom tanpa localStorage.
 * Nilai yang tidak dikenal diabaikan agar preferensi lama tidak merusak UI.
 */
export function bacaLocaleTersimpan(): Locale {
  try {
    const nilai = window.localStorage.getItem(KUNCI_SIMPAN);
    if (nilai && (LOCALES as readonly string[]).includes(nilai)) {
      return nilai as Locale;
    }
  } catch {
    // localStorage bisa diblokir (mode privat); jatuh ke bahasa bawaan.
  }
  return LOCALE_BAWAAN;
}

export interface KonteksBahasa {
  locale: Locale;
  /** Mengubah bahasa dan menyimpannya untuk kunjungan berikutnya. */
  setLocale: (locale: Locale) => void;
  /**
   * Menerjemahkan kunci. Placeholder `{nama}` diganti dari `params`.
   * Bila kunci tidak ada, kunci itu sendiri dikembalikan agar tidak kosong.
   */
  t: (kunci: KunciTerjemahan, params?: Record<string, string | number>) => string;
  /** Tag BCP-47 untuk format tanggal/angka. */
  tagLocale: string;
}

const BahasaContext = createContext<KonteksBahasa | null>(null);

export function BahasaProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => bacaLocaleTersimpan());

  // Sinkronkan atribut lang pada <html> agar pembaca layar & mesin pencari benar.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((baru: Locale) => {
    setLocaleState(baru);
    try {
      window.localStorage.setItem(KUNCI_SIMPAN, baru);
    } catch {
      // Gagal menyimpan bukan alasan untuk membatalkan perubahan bahasa.
    }
  }, []);

  const t = useCallback<KonteksBahasa["t"]>(
    (kunci, params) => {
      const teks = kamus[locale][kunci] ?? kamus[LOCALE_BAWAAN][kunci] ?? kunci;
      if (!params) return teks;
      return teks.replace(/\{(\w+)\}/g, (utuh, nama: string) => {
        const nilai = params[nama];
        return nilai === undefined ? utuh : String(nilai);
      });
    },
    [locale],
  );

  const nilai = useMemo<KonteksBahasa>(
    () => ({ locale, setLocale, t, tagLocale: TAG_LOCALE[locale] }),
    [locale, setLocale, t],
  );

  return <BahasaContext.Provider value={nilai}>{children}</BahasaContext.Provider>;
}

/**
 * Terjemahan bahasa bawaan, dipakai bila komponen dirender di luar provider
 * (mis. unit test komponen tunggal). UI tetap tampil dalam bahasa Indonesia
 * alih-alih melempar error.
 */
const KONTEKS_BAWAAN: KonteksBahasa = {
  locale: LOCALE_BAWAAN,
  setLocale: () => {},
  t: (kunci, params) => {
    const teks = kamus[LOCALE_BAWAAN][kunci] ?? kunci;
    if (!params) return teks;
    return teks.replace(/\{(\w+)\}/g, (utuh, nama: string) => {
      const nilai = params[nama];
      return nilai === undefined ? utuh : String(nilai);
    });
  },
  tagLocale: TAG_LOCALE[LOCALE_BAWAAN],
};

/** Hook utama. Di luar `<BahasaProvider>` jatuh ke bahasa bawaan. */
export function useBahasa(): KonteksBahasa {
  return useContext(BahasaContext) ?? KONTEKS_BAWAAN;
}
