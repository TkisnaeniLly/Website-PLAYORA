/**
 * Lokalisasi konten dari database.
 *
 * Konten tersimpan dalam bahasa Indonesia pada kolom utama, dengan kolom
 * `*En` berisi terjemahan bahasa Inggris (boleh kosong). Fungsi di sini
 * memilih nilai yang tepat sesuai bahasa pengguna, dengan **jatuh ke bahasa
 * Indonesia** bila terjemahan belum tersedia — sehingga UI tidak pernah kosong.
 */

export type Bahasa = "id" | "en";

export const BAHASA_SAH: readonly Bahasa[] = ["id", "en"];

/** Menormalkan nilai `lang` dari query menjadi bahasa yang dikenal. */
export function bacaBahasa(nilai: unknown): Bahasa {
  return nilai === "en" ? "en" : "id";
}

/**
 * Memilih teks sesuai bahasa.
 * @param teksId teks sumber (Indonesia)
 * @param teksEn terjemahan Inggris (bisa null/kosong)
 */
export function ambilTeks(
  teksId: string | null | undefined,
  teksEn: string | null | undefined,
  bahasa: Bahasa,
): string {
  if (bahasa === "en") {
    const en = teksEn?.trim();
    if (en) return en;
  }
  return teksId ?? "";
}

/** Sama seperti `ambilTeks`, tetapi mempertahankan `null` untuk kolom opsional. */
export function ambilTeksOpsional(
  teksId: string | null | undefined,
  teksEn: string | null | undefined,
  bahasa: Bahasa,
): string | null {
  if (bahasa === "en") {
    const en = teksEn?.trim();
    if (en) return en;
  }
  return teksId ?? null;
}
