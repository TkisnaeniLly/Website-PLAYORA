/**
 * Layanan impor katalog game & harga/promo.
 *
 * Dua alur terpisah, sesuai pembagian tanggung jawab:
 *   1. imporKatalog() — metadata game dari RAWG (sekali jalan / manual).
 *   2. imporHarga()   — harga & promo dari CheapShark untuk game yang SUDAH
 *                       ada di katalog (aman dijalankan berulang / terjadwal).
 *
 * Prinsip:
 *   - IDEMPOTEN: game dicocokkan lewat tabel `game_sources` (provider+externalId),
 *     bukan lewat judul, sehingga impor ulang memperbarui alih-alih menggandakan.
 *   - TIDAK menimpa data kurasi admin: field yang sudah diisi manual (deskripsi,
 *     genre, cover, isPopular) tidak ditimpa saat impor ulang. Hanya field
 *     "fakta" dari sumber (developer, publisher, tanggal rilis) yang disegarkan.
 *   - Game hasil impor masuk sebagai DRAFT kecuali `terbitkan` diminta, agar
 *     admin tetap mengurasi sebelum tampil publik.
 *   - Kegagalan satu item tidak menggagalkan seluruh proses (partial success).
 */
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";
import { simpanDariUrl } from "../../utils/penyimpananGambar";
import {
  ambilDaftarGame,
  ambilDetailGame,
  rawgTerkonfigurasi,
  type RawgGame,
} from "./rawg.client";
import { ambilDaftarToko, ambilDetailDeal, ambilHargaGame, ambilPromo } from "./cheapshark.client";

export const PROVIDER_RAWG = "RAWG";
export const PROVIDER_CHEAPSHARK = "CHEAPSHARK";

export interface RingkasanImpor {
  runId: string;
  provider: string;
  status: "SUCCESS" | "PARTIAL" | "FAILED";
  diminta: number;
  dibuat: number;
  diperbarui: number;
  dilewati: number;
  gagal: number;
  catatan: string[];
  durasiMs: number;
}

// ------------------------------------------------------------------ util

export function keSlug(nilai: string): string {
  return nilai
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

/** Pastikan slug unik dengan menambahkan sufiks angka bila bentrok. */
async function slugUnik(dasar: string, kecualiId?: string): Promise<string> {
  const akar = dasar.length > 0 ? dasar : "game";
  let calon = akar.slice(0, 215);
  let nomor = 1;

  // Batas 50 percobaan agar tidak pernah berputar tanpa akhir.
  while (nomor <= 50) {
    const bentrok = await prisma.game.findFirst({
      where: { slug: calon, ...(kecualiId ? { NOT: { id: kecualiId } } : {}) },
      select: { id: true },
    });
    if (!bentrok) return calon;
    nomor += 1;
    calon = `${akar.slice(0, 210)}-${nomor}`;
  }

  return `${akar.slice(0, 200)}-${Date.now().toString(36)}`;
}

/** Mengambil satu nilai genre dari daftar RAWG (katalog memakai satu genre). */
function genreUtama(game: RawgGame): string {
  const nama = game.genres?.[0]?.name?.trim();
  return (nama && nama.length > 0 ? nama : "Lainnya").slice(0, 100);
}

function deskripsiRingkas(game: RawgGame): string {
  const mentah = (game.description_raw ?? "").trim();
  if (mentah.length > 0) return mentah.slice(0, 5000);

  const bagian = [game.name];
  if (game.released) bagian.push(`dirilis ${game.released}`);
  if (game.genres?.length) bagian.push(`bergenre ${game.genres.map((g) => g.name).join(", ")}`);
  return `${bagian.join(", ")}.`;
}

function tanggalRilis(nilai: string | null): Date | null {
  if (!nilai) return null;
  const tanggal = new Date(`${nilai}T00:00:00Z`);
  return Number.isNaN(tanggal.getTime()) ? null : tanggal;
}

/** Platform RAWG dipetakan ke tabel `platforms` berdasarkan nama. */
async function pastikanPlatform(nama: string[]): Promise<string[]> {
  const id: string[] = [];
  const unik = [...new Set(nama.map((n) => n.trim()).filter((n) => n.length > 0))].slice(0, 10);

  for (const namaPlatform of unik) {
    const potong = namaPlatform.slice(0, 50);
    const baris = await prisma.platform.upsert({
      where: { name: potong },
      create: { name: potong },
      update: {},
      select: { id: true },
    });
    id.push(baris.id);
  }

  return id;
}

function catatError(daftar: string[], pesan: string): void {
  if (daftar.length < 20) daftar.push(pesan);
}

// ------------------------------------------------------------ impor katalog

export interface OpsiImporKatalog {
  jumlah: number;
  halaman?: number;
  urutkan?: string;
  /** Ambil detail per game (developer/publisher/deskripsi). Lebih lambat. */
  lengkap?: boolean;
  /** Terbitkan langsung. Default false → DRAFT agar dikurasi admin dulu. */
  terbitkan?: boolean;
  /** Unduh cover ke penyimpanan lokal. */
  unduhCover?: boolean;
}

/**
 * Mengimpor metadata game dari RAWG ke tabel `games`.
 * Dipanggil manual oleh admin; aman diulang.
 */
export async function imporKatalog(opsi: OpsiImporKatalog): Promise<RingkasanImpor> {
  const mulai = Date.now();
  const catatan: string[] = [];

  const run = await prisma.gameImportRun.create({
    data: { provider: PROVIDER_RAWG, status: "RUNNING", itemsRequested: opsi.jumlah },
  });

  let dibuat = 0;
  let diperbarui = 0;
  let dilewati = 0;
  let gagal = 0;

  try {
    if (!rawgTerkonfigurasi()) {
      throw ApiError.badRequest(
        "RAWG_API_KEY belum diisi pada backend/.env. Daftarkan API key gratis di https://rawg.io/apidocs",
      );
    }

    // RAWG membatasi page_size 40; ambil per halaman bila jumlah lebih besar.
    const terkumpul: RawgGame[] = [];
    let halaman = opsi.halaman ?? 1;
    while (terkumpul.length < opsi.jumlah) {
      const sisa = opsi.jumlah - terkumpul.length;
      const batch = await ambilDaftarGame({
        jumlah: Math.min(sisa, 40),
        halaman,
        urutkan: opsi.urutkan,
      });
      if (batch.length === 0) break;
      terkumpul.push(...batch);
      halaman += 1;
      // Jaga-jaga agar tidak memanggil tanpa henti bila API mengulang halaman.
      if (halaman > 50) break;
    }

    for (const ringkas of terkumpul) {
      try {
        const game = opsi.lengkap ? await ambilDetailGame(ringkas.id) : ringkas;
        const slugSumber = game.slug ?? keSlug(game.name);

        const sumber = await prisma.gameSource.findUnique({
          where: { provider_externalId: { provider: PROVIDER_RAWG, externalId: String(game.id) } },
          select: { gameId: true },
        });

        const platformNama = (game.platforms ?? []).map((p) => p.platform.name);
        const platformIds = await pastikanPlatform(platformNama);

        if (sumber) {
          // Sudah pernah diimpor: perbarui fakta saja, jangan timpa kurasi admin.
          await prisma.game.update({
            where: { id: sumber.gameId },
            data: {
              ...(game.developers?.[0]?.name ? { developer: game.developers[0].name.slice(0, 150) } : {}),
              ...(game.publishers?.[0]?.name ? { publisher: game.publishers[0].name.slice(0, 150) } : {}),
              ...(tanggalRilis(game.released) ? { releaseDate: tanggalRilis(game.released) } : {}),
            },
          });

          if (platformIds.length > 0) {
            await prisma.gamePlatform.createMany({
              data: platformIds.map((platformId) => ({ gameId: sumber.gameId, platformId })),
              skipDuplicates: true,
            });
          }

          await prisma.gameSource.update({
            where: { provider_externalId: { provider: PROVIDER_RAWG, externalId: String(game.id) } },
            data: { rawgSlug: slugSumber.slice(0, 220) },
          });

          diperbarui += 1;
          continue;
        }

        // Game baru: cek bentrok slug lebih dulu.
        const slug = await slugUnik(keSlug(slugSumber || game.name));

        let coverUrl: string | null = game.background_image ?? null;
        if (opsi.unduhCover && coverUrl) {
          const lokal = await simpanDariUrl(coverUrl, "playora/cover");
          if (lokal) coverUrl = lokal;
          else catatError(catatan, `Cover ${game.name} gagal diunduh; memakai URL sumber.`);
        }

        const dibuatGame = await prisma.game.create({
          data: {
            title: game.name.slice(0, 200),
            // RAWG berbahasa Inggris: isi kolom EN sekaligus sebagai sumber utama.
            titleEn: game.name.slice(0, 200),
            slug,
            description: deskripsiRingkas(game),
            descriptionEn: deskripsiRingkas(game),
            genre: genreUtama(game),
            developer: game.developers?.[0]?.name?.slice(0, 150) ?? null,
            publisher: game.publishers?.[0]?.name?.slice(0, 150) ?? null,
            releaseDate: tanggalRilis(game.released),
            coverImageUrl: coverUrl ? coverUrl.slice(0, 500) : null,
            isPopular: false,
            status: opsi.terbitkan ? "PUBLISHED" : "DRAFT",
            platforms: {
              create: platformIds.map((platformId) => ({ platformId })),
            },
            sources: {
              create: {
                provider: PROVIDER_RAWG,
                externalId: String(game.id),
                rawgSlug: slugSumber.slice(0, 220),
              },
            },
          },
          select: { id: true },
        });

        // Simpan pemetaan ID RAWG → ID internal agar harga bisa dicocokkan nanti.
        void dibuatGame;
        dibuat += 1;
      } catch (error) {
        gagal += 1;
        const pesan = error instanceof Error ? error.message : String(error);
        catatError(catatan, `Gagal impor "${ringkas.name}": ${pesan}`);
      }
    }

    if (dibuat === 0 && diperbarui === 0 && gagal === 0) dilewati = opsi.jumlah;

    const status = gagal === 0 ? "SUCCESS" : dibuat + diperbarui > 0 ? "PARTIAL" : "FAILED";

    await prisma.gameImportRun.update({
      where: { id: run.id },
      data: {
        status,
        itemsCreated: dibuat,
        itemsUpdated: diperbarui,
        itemsSkipped: dilewati,
        itemsFailed: gagal,
        finishedAt: new Date(),
        ...(catatan.length > 0 ? { errorMessage: catatan.join("\n").slice(0, 8000) } : {}),
      },
    });

    return {
      runId: run.id,
      provider: PROVIDER_RAWG,
      status,
      diminta: opsi.jumlah,
      dibuat,
      diperbarui,
      dilewati,
      gagal,
      catatan,
      durasiMs: Date.now() - mulai,
    };
  } catch (error) {
    const pesan = error instanceof Error ? error.message : String(error);

    await prisma.gameImportRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        errorMessage: [pesan, ...catatan].join("\n").slice(0, 8000),
        itemsFailed: gagal,
      },
    });

    throw error;
  }
}

// -------------------------------------------------------------- impor harga

export interface OpsiImporHarga {
  /** Batas jumlah promo yang diambil dari CheapShark. */
  jumlah: number;
  /** Hanya ambil promo dari toko tertentu (ID CheapShark, mis. "1" = Steam). */
  tokoId?: string;
  /** Harga maksimum dalam USD. */
  maksHarga?: number;
  /** Perbarui harga untuk semua game katalog (bukan hanya yang sedang promo). */
  termasukSemuaGame?: boolean;
}

/**
 * Menyegarkan tabel `stores` + `game_offers` dari CheapShark.
 *
 * Pencocokan judul: CheapShark mengembalikan `title`/`internalName`, sedangkan
 * katalog kita bisa berasal dari RAWG. Pencocokan dilakukan dengan
 * menormalkan judul (huruf kecil, tanpa simbol) dan memilih kandidat terbaik.
 */
export async function imporHarga(opsi: OpsiImporHarga): Promise<RingkasanImpor> {
  const mulai = Date.now();
  const catatan: string[] = [];

  const run = await prisma.gameImportRun.create({
    data: { provider: PROVIDER_CHEAPSHARK, status: "RUNNING", itemsRequested: opsi.jumlah },
  });

  let dibuat = 0;
  let diperbarui = 0;
  let dilewati = 0;
  let gagal = 0;

  try {
    // 1. Sinkronkan daftar toko agar offer punya FK yang valid.
    const toko = await ambilDaftarToko();
    const petaToko = new Map<string, string>();
    for (const t of toko) {
      const baris = await prisma.store.upsert({
        where: { externalId: t.storeID },
        create: {
          externalId: t.storeID,
          name: t.storeName.slice(0, 100),
          isActive: t.isActive === 1,
        },
        update: { name: t.storeName.slice(0, 100), isActive: t.isActive === 1 },
        select: { id: true },
      });
      petaToko.set(t.storeID, baris.id);
    }

    // 2. Kumpulkan promo (atau harga semua game bila diminta).
    const kandidat: {
      dealId: string;
      storeExternalId: string;
      title: string;
      salePrice: number;
      normalPrice: number;
      savings: number;
      isOnSale: boolean;
      lastChange: Date | null;
    }[] = [];

    if (opsi.termasukSemuaGame) {
      const gameLokal = await prisma.game.findMany({
        select: { title: true },
        take: 200,
      });
      for (const g of gameLokal) {
        try {
          // `/games?title=` hanya memberi ID deal termurah per game.
          const cocok = await ambilHargaGame(g.title);
          if (cocok.length === 0) {
            catatError(catatan, `"${g.title}" tidak ditemukan di CheapShark.`);
            continue;
          }

          // Ambil detail deal agar harga normal & toko diketahui.
          // Deal bisa kedaluwarsa (HTTP 404) — lewati saja, bukan kegagalan impor.
          let detail;
          try {
            detail = await ambilDetailDeal(cocok[0]!.cheapestDealID);
          } catch {
            dilewati += 1;
            catatError(catatan, `"${g.title}" dilewati: deal CheapShark sudah tidak aktif.`);
            continue;
          }

          const info = detail.gameInfo;
          if (!info) continue;

          const sale = Number(info.salePrice);
          const retail = Number(info.retailPrice);
          if (!Number.isFinite(sale) || !Number.isFinite(retail) || retail <= 0) continue;

          kandidat.push({
            dealId: cocok[0]!.cheapestDealID,
            storeExternalId: info.storeID,
            title: g.title,
            salePrice: sale,
            normalPrice: retail,
            savings: Math.max(0, Math.round(((retail - sale) / retail) * 100)),
            isOnSale: sale < retail,
            lastChange: null,
          });
        } catch (error) {
          const pesan = error instanceof Error ? error.message : String(error);
          catatError(catatan, `Harga "${g.title}" gagal diambil: ${pesan}`);
        }
      }
    } else {
      let halaman = 0;
      while (kandidat.length < opsi.jumlah && halaman < 10) {
        const promo = await ambilPromo({
          jumlah: Math.min(opsi.jumlah - kandidat.length, 60),
          halaman,
          tokoId: opsi.tokoId,
          maksHarga: opsi.maksHarga,
        });
        if (promo.length === 0) break;
        for (const d of promo) {
          kandidat.push({
            dealId: d.dealID,
            storeExternalId: d.storeID,
            title: d.title,
            salePrice: Number(d.salePrice),
            normalPrice: Number(d.normalPrice),
            savings: Math.round(Number(d.savings) || 0),
            isOnSale: d.isOnSale === "1",
            lastChange: d.lastChange ? new Date(d.lastChange * 1000) : null,
          });
        }
        halaman += 1;
      }
    }

    // 3. Petakan judul → game lokal (sekali muat, bukan query per item).
    const semuaGame = await prisma.game.findMany({ select: { id: true, title: true } });
    const petaJudul = new Map<string, string>();
    for (const g of semuaGame) {
      petaJudul.set(keSlug(g.title), g.id);
    }

    // 4. Upsert offer.
    for (const k of kandidat) {
      try {
        const gameId = petaJudul.get(keSlug(k.title));
        const storeId = petaToko.get(k.storeExternalId);

        if (!gameId || !storeId) {
          dilewati += 1;
          continue;
        }

        const sudahAda = await prisma.gameOffer.findUnique({
          where: { dealId: k.dealId },
          select: { id: true },
        });

        const data = {
          gameId,
          storeId,
          price: new Prisma.Decimal(k.salePrice.toFixed(2)),
          normalPrice: new Prisma.Decimal(k.normalPrice.toFixed(2)),
          savingsPercent: Math.max(0, Math.min(100, k.savings)),
          isOnSale: k.isOnSale,
          currency: "USD",
          // `dealId` sudah URL-encoded dari CheapShark; jangan di-encode ulang.
          dealUrl: `https://www.cheapshark.com/redirect?dealID=${k.dealId}`,
          lastChangedAt: k.lastChange,
          fetchedAt: new Date(),
        };

        if (sudahAda) {
          await prisma.gameOffer.update({ where: { id: sudahAda.id }, data });
          diperbarui += 1;
        } else {
          await prisma.gameOffer.create({ data: { dealId: k.dealId, ...data } });
          dibuat += 1;
        }
      } catch (error) {
        gagal += 1;
        const pesan = error instanceof Error ? error.message : String(error);
        catatError(catatan, `Gagal simpan offer "${k.title}": ${pesan}`);
      }
    }

    const status = gagal === 0 ? "SUCCESS" : dibuat + diperbarui > 0 ? "PARTIAL" : "FAILED";

    await prisma.gameImportRun.update({
      where: { id: run.id },
      data: {
        status,
        itemsCreated: dibuat,
        itemsUpdated: diperbarui,
        itemsSkipped: dilewati,
        itemsFailed: gagal,
        finishedAt: new Date(),
        ...(catatan.length > 0 ? { errorMessage: catatan.join("\n").slice(0, 8000) } : {}),
      },
    });

    return {
      runId: run.id,
      provider: PROVIDER_CHEAPSHARK,
      status,
      diminta: opsi.jumlah,
      dibuat,
      diperbarui,
      dilewati,
      gagal,
      catatan,
      durasiMs: Date.now() - mulai,
    };
  } catch (error) {
    const pesan = error instanceof Error ? error.message : String(error);

    await prisma.gameImportRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        errorMessage: [pesan, ...catatan].join("\n").slice(0, 8000),
        itemsFailed: gagal,
      },
    });

    throw error;
  }
}

/** Riwayat impor terakhir untuk ditampilkan di panel admin. */
export async function riwayatImpor(batas = 20) {
  return prisma.gameImportRun.findMany({
    orderBy: { startedAt: "desc" },
    take: batas,
  });
}
