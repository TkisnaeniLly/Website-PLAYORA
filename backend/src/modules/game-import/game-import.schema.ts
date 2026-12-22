import { z } from "zod";

/**
 * Impor katalog dari RAWG.
 * `jumlah` dibatasi 1..200 agar satu permintaan tidak menghabiskan kuota API.
 */
export const imporKatalogSchema = z.object({
  jumlah: z.coerce.number().int().min(1).max(200).default(20),
  halaman: z.coerce.number().int().min(1).max(50).optional(),
  urutkan: z
    .enum(["-added", "-rating", "-metacritic", "-released", "name"])
    .default("-added"),
  lengkap: z.boolean().default(false),
  terbitkan: z.boolean().default(false),
  unduhCover: z.boolean().default(true),
});

/**
 * Impor harga & promo dari CheapShark.
 */
export const imporHargaSchema = z.object({
  jumlah: z.coerce.number().int().min(1).max(200).default(40),
  tokoId: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, "ID toko CheapShark harus berupa angka.")
    .optional(),
  maksHarga: z.coerce.number().min(0).max(1000).optional(),
  termasukSemuaGame: z.boolean().default(false),
});

export type ImporKatalogInput = z.infer<typeof imporKatalogSchema>;
export type ImporHargaInput = z.infer<typeof imporHargaSchema>;
