import { Router } from "express";
import type { Request, Response } from "express";
import { authenticate, authorize } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import { sendSuccess } from "../../utils/response";
import { rawgTerkonfigurasi } from "./rawg.client";
import { imporHarga, imporKatalog, riwayatImpor } from "./game-import.service";
import { imporHargaSchema, imporKatalogSchema } from "./game-import.schema";
import type { ImporHargaInput, ImporKatalogInput } from "./game-import.schema";

/**
 * Endpoint admin untuk impor data eksternal.
 *
 * Semua rute hanya untuk ADMIN. Impor dijalankan SERVER-SIDE, sehingga
 * API key RAWG tidak pernah bocor ke browser.
 */
export const adminGameImportRoutes = Router();

adminGameImportRoutes.use(authenticate);
adminGameImportRoutes.use(authorize("ADMIN"));

/** Status kesiapan integrasi (apakah API key RAWG sudah diisi). */
async function getStatus(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, {
    rawg: { terkonfigurasi: rawgTerkonfigurasi() },
    cheapshark: { terkonfigurasi: true, butuhApiKey: false },
  });
}

async function postKatalog(req: Request, res: Response): Promise<void> {
  // Body sudah divalidasi & dikonversi oleh middleware `validate`.
  const opsi = req.body as ImporKatalogInput;
  const ringkasan = await imporKatalog(opsi);
  sendSuccess(res, { impor: ringkasan }, 201);
}

async function postHarga(req: Request, res: Response): Promise<void> {
  const opsi = req.body as ImporHargaInput;
  const ringkasan = await imporHarga(opsi);
  sendSuccess(res, { impor: ringkasan }, 201);
}

async function getRiwayat(req: Request, res: Response): Promise<void> {
  const mentah = Number(req.query.limit ?? 20);
  const batas = Number.isFinite(mentah) ? Math.min(Math.max(Math.trunc(mentah), 1), 100) : 20;
  const items = await riwayatImpor(batas);
  sendSuccess(res, { items });
}

adminGameImportRoutes.get("/status", getStatus);
adminGameImportRoutes.post("/catalog", validate(imporKatalogSchema), postKatalog);
adminGameImportRoutes.post("/prices", validate(imporHargaSchema), postHarga);
adminGameImportRoutes.get("/runs", getRiwayat);
