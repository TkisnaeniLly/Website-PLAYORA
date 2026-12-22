/**
 * Penyimpanan gambar lokal.
 *
 * Menggantikan Cloudinary: gambar data URL disimpan sebagai berkas di
 * `backend/storage/uploads/<folder>/` lalu disajikan secara statis pada
 * `/uploads/...`. Tidak ada dependensi eksternal maupun kredensial.
 *
 * Folder yang dipakai tetap mengikuti skema lama (`playora/avatar`,
 * `playora/cover`, `playora/artikel`) agar frontend tidak perlu berubah;
 * garis miring pada nama folder dipetakan menjadi sub-direktori.
 */
import { createHash, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "./ApiError";

const MIME_IZIN = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAKSIMAL_BYTES = 2 * 1024 * 1024;

const EKSTENSI: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Akar penyimpanan: `backend/storage/uploads`. */
export const AKAR_PENYIMPANAN = path.resolve(__dirname, "../../storage/uploads");

/**
 * URL publik dasar gambar. Bisa diatur lewat `PUBLIC_BASE_URL`
 * (mis. `https://playora.id`); default memakai host backend lokal.
 */
const BASE_URL_PUBLIK = (process.env.PUBLIC_BASE_URL ?? "http://localhost:5055").replace(/\/+$/, "");

export interface HasilUnggah {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/** Penyimpanan lokal selalu tersedia — tidak perlu konfigurasi. */
export function uploadTerkonfigurasi(): boolean {
  return true;
}

/**
 * Membaca dimensi gambar dari header berkas tanpa pustaka tambahan.
 * Hanya mendukung format yang diizinkan. Mengembalikan 0 bila gagal dibaca.
 */
function bacaDimensi(buffer: Buffer, mime: string): { width: number; height: number } {
  try {
    if (mime === "image/png" && buffer.length >= 24) {
      // Signature PNG: 8 byte, lalu chunk IHDR (lebar & tinggi big-endian).
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }

    if (mime === "image/gif" && buffer.length >= 10) {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }

    if (mime === "image/jpeg") {
      // Telusuri segmen JPEG hingga menemukan SOF (0xFFC0..0xFFCF).
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const penanda = buffer[offset + 1]!;
        const panjang = buffer.readUInt16BE(offset + 2);
        const sof = penanda >= 0xc0 && penanda <= 0xcf && penanda !== 0xc4 && penanda !== 0xc8 && penanda !== 0xcc;
        if (sof) {
          return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
        }
        offset += 2 + panjang;
      }
    }

    if (mime === "image/webp" && buffer.length >= 30) {
      // VP8X (extended): dimensi 24-bit little-endian di offset 24 & 27.
      if (buffer.toString("ascii", 12, 16) === "VP8X") {
        const w = buffer.readUIntLE(24, 3) + 1;
        const h = buffer.readUIntLE(27, 3) + 1;
        return { width: w, height: h };
      }
      // VP8 lossy: dimensi di offset 26 (14 bit).
      if (buffer.toString("ascii", 12, 16) === "VP8 ") {
        return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
      }
      // VP8L lossless: 14 bit per dimensi pada offset 21.
      if (buffer.toString("ascii", 12, 16) === "VP8L") {
        const bits = buffer.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
  } catch {
    // Header rusak/tak terduga — biarkan 0, bukan kegagalan fatal.
  }

  return { width: 0, height: 0 };
}

/**
 * Menyimpan gambar dari data URL base64 ke disk.
 *
 * Nama berkas memakai hash isi + sufiks acak agar unik dan aman dari
 * path traversal (nama asli dari klien tidak pernah dipakai).
 */
export async function simpanDataUrl(dataUrl: string, folder: string): Promise<HasilUnggah> {
  const cocok = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!cocok) {
    throw ApiError.badRequest("Format gambar tidak dikenali. Gunakan data URL base64 dari berkas gambar.");
  }

  const mime = cocok[1]!.toLowerCase();
  if (!MIME_IZIN.includes(mime)) {
    throw ApiError.badRequest(`Format gambar tidak didukung. Gunakan ${MIME_IZIN.join(", ")}.`);
  }

  const base64 = cocok[2]!;
  const perkiraanBytes = Math.floor((base64.length * 3) / 4);
  if (perkiraanBytes > MAKSIMAL_BYTES) {
    throw ApiError.badRequest("Ukuran gambar maksimal 2 MB.");
  }

  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) {
    throw ApiError.badRequest("Data gambar kosong.");
  }
  if (buffer.length > MAKSIMAL_BYTES) {
    throw ApiError.badRequest("Ukuran gambar maksimal 2 MB.");
  }

  // Folder dibatasi: hanya huruf, angka, garis miring, dan tanda hubung.
  const folderAman = folder.replace(/[^a-zA-Z0-9/-]/g, "").replace(/^\/+|\/+$/g, "");
  if (folderAman.length === 0) {
    throw ApiError.badRequest("Folder tujuan tidak valid.");
  }

  const ekstensi = EKSTENSI[mime]!;
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 16);
  const namaBerkas = `${hash}-${randomBytes(4).toString("hex")}.${ekstensi}`;

  const direktori = path.join(AKAR_PENYIMPANAN, folderAman);
  const jalurBerkas = path.join(direktori, namaBerkas);

  // Pastikan path akhir tidak keluar dari akar penyimpanan.
  if (!jalurBerkas.startsWith(AKAR_PENYIMPANAN + path.sep)) {
    throw ApiError.badRequest("Folder tujuan tidak valid.");
  }

  await mkdir(direktori, { recursive: true });
  await writeFile(jalurBerkas, buffer);

  const dimensi = bacaDimensi(buffer, mime);
  const jalurPublik = `/uploads/${folderAman}/${namaBerkas}`;

  return {
    url: `${BASE_URL_PUBLIK}${jalurPublik}`,
    publicId: `${folderAman}/${namaBerkas}`,
    width: dimensi.width,
    height: dimensi.height,
  };
}

/**
 * Menyimpan gambar dari URL eksternal (dipakai modul impor katalog).
 * Gagal mengambil gambar TIDAK menggagalkan impor — hanya mengembalikan null.
 */
export async function simpanDariUrl(
  url: string | null | undefined,
  folder: string,
): Promise<string | null> {
  if (!url) return null;

  try {
    const respons = await fetch(url, {
      headers: { "User-Agent": "PlayoraImport/1.0" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!respons.ok) return null;

    const mime = (respons.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
    if (!MIME_IZIN.includes(mime)) return null;

    const panjang = Number(respons.headers.get("content-length") ?? "0");
    if (panjang > MAKSIMAL_BYTES) return null;

    const buffer = Buffer.from(await respons.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAKSIMAL_BYTES) return null;

    const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    const hasil = await simpanDataUrl(dataUrl, folder);
    return hasil.url;
  } catch {
    return null;
  }
}
