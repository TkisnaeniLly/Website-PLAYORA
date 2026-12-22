import { ApiError } from "./ApiError";

/**
 * Penerjemah konten (Indonesia → Inggris) memakai endpoint Google Translate
 * yang bebas kunci API.
 *
 * Catatan penting:
 *  - Ini bukan API resmi ber-SLA. Bila Google mengubah perilakunya, penerjemahan
 *    gagal dengan pesan jelas dan konten tetap tersimpan dalam bahasa Indonesia.
 *  - Teks dipecah per paragraf karena endpoint membatasi panjang per permintaan
 *    (batas aman ±4.000 karakter per panggilan).
 *  - Hasilnya **tidak pernah menggagalkan penyimpanan**; pemanggil memakai
 *    `terjemahkanAman` yang mengembalikan `null` saat gagal.
 */

const ENDPOINT = "https://translate.googleapis.com/translate_a/single";
const BATAS_PER_PANGGILAN = 4000;
const TIMEOUT_MS = 12_000;
const USER_AGENT = "PlayoraTranslate/1.0";

/** Memecah teks panjang menjadi potongan utuh per baris/paragraf. */
function pecah(teks: string, batas: number): string[] {
  if (teks.length <= batas) return [teks];

  const potongan: string[] = [];
  let sisa = teks;

  while (sisa.length > batas) {
    // Utamakan potong di akhir baris, lalu di spasi, agar kalimat tidak terbelah.
    const kandidat = sisa.slice(0, batas);
    const titikBaris = kandidat.lastIndexOf("\n");
    const titikSpasi = kandidat.lastIndexOf(" ");
    const potong = titikBaris > batas * 0.5 ? titikBaris + 1 : titikSpasi > batas * 0.5 ? titikSpasi + 1 : batas;

    potongan.push(sisa.slice(0, potong));
    sisa = sisa.slice(potong);
  }

  if (sisa.length > 0) potongan.push(sisa);
  return potongan;
}

/** Menerjemahkan satu potongan teks (≤4.000 karakter). */
async function terjemahkanPotongan(teks: string, dari: string, ke: string): Promise<string> {
  const url = new URL(ENDPOINT);
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", dari);
  url.searchParams.set("tl", ke);
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", teks);

  let respons: Response;
  try {
    respons = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw ApiError.internal("Gagal menghubungi layanan terjemahan. Periksa koneksi internet server.");
  }

  if (!respons.ok) {
    throw ApiError.internal(`Layanan terjemahan membalas HTTP ${respons.status}.`);
  }

  // Bentuk respons: [ [ ["teks terjemahan","teks asli",...], ... ], ... ]
  const data = (await respons.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw ApiError.internal("Format respons layanan terjemahan tidak dikenali.");
  }

  return (data[0] as unknown[])
    .map((baris) => (Array.isArray(baris) ? String(baris[0] ?? "") : ""))
    .join("")
    .trim();
}

/** Menerjemahkan teks utuh, memecahnya bila melebihi batas per panggilan. */
export async function terjemahkan(teks: string, dari = "id", ke = "en"): Promise<string> {
  const bersih = teks.trim();
  if (bersih.length === 0) return "";

  const bagian = pecah(bersih, BATAS_PER_PANGGILAN);
  const hasil: string[] = [];

  for (const potongan of bagian) {
    hasil.push(await terjemahkanPotongan(potongan, dari, ke));
  }

  return hasil.join("");
}

/**
 * Versi tahan gagal: mengembalikan `null` bila terjemahan gagal atau kosong.
 * Dipakai saat menyimpan konten agar kegagalan layanan eksternal tidak
 * menghalangi admin menyimpan artikel/game.
 */
export async function terjemahkanAman(teks: string): Promise<string | null> {
  const bersih = teks?.trim();
  if (!bersih) return null;

  try {
    const hasil = await terjemahkan(bersih);
    return hasil.length > 0 ? hasil : null;
  } catch {
    return null;
  }
}

/**
 * Menerjemahkan beberapa teks sekaligus secara berurutan.
 * Urutan dijaga agar hasil bisa dipetakan kembali ke kolom asalnya.
 */
export async function terjemahkanBanyak(nilai: (string | null | undefined)[]): Promise<(string | null)[]> {
  const hasil: (string | null)[] = [];
  for (const teks of nilai) {
    hasil.push(teks && teks.trim() ? await terjemahkanAman(teks) : null);
  }
  return hasil;
}
