import { z } from "zod";

export const uploadGambarSchema = z.object({
  dataUrl: z
    .string()
    .trim()
    .min(1, "Data gambar wajib diisi.")
    .max(3_000_000, "Data gambar terlalu besar."),
});

export const uploadAdminSchema = uploadGambarSchema.extend({
  folder: z.enum(["playora/cover", "playora/artikel"], {
    message: "Folder tujuan tidak diizinkan.",
  }),
});

export type UploadGambarInput = z.infer<typeof uploadGambarSchema>;
export type UploadAdminInput = z.infer<typeof uploadAdminSchema>;
