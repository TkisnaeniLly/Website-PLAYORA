import { Router } from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import { validateQuery } from "../../middlewares/validate";
import { sendSuccess } from "../../utils/response";
import { daftarPromo, daftarToko, hargaGame } from "./harga.service";

const daftarPromoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(20),
  minimalDiskon: z.coerce.number().int().min(0).max(100).optional(),
  toko: z.string().trim().min(1).max(100).optional(),
  maksHarga: z.coerce.number().min(0).max(1000).optional(),
});

/** Rute publik harga & promo, dipasang di `/api/v1/games`. */
export const hargaRoutes = Router();

async function getPromo(_req: Request, res: Response): Promise<void> {
  const query = res.locals.query as z.infer<typeof daftarPromoQuerySchema>;
  const hasil = await daftarPromo(query);
  sendSuccess(res, { items: hasil.items }, 200, {
    page: hasil.page,
    limit: hasil.limit,
    total: hasil.total,
  });
}

async function getToko(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, { items: await daftarToko() });
}

async function getHargaGame(req: Request, res: Response): Promise<void> {
  const slug = req.params.slug;
  if (typeof slug !== "string" || slug.length === 0) {
    res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Game tidak ditemukan." } });
    return;
  }
  sendSuccess(res, await hargaGame(slug));
}

// Didaftarkan sebelum "/:slug" pada router games agar tidak tertangkap sebagai slug.
hargaRoutes.get("/meta/promo", validateQuery(daftarPromoQuerySchema), getPromo);
hargaRoutes.get("/meta/stores", getToko);
hargaRoutes.get("/:slug/prices", getHargaGame);
