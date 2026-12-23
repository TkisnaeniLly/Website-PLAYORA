import type { Request, Response } from "express";
import { sendSuccess } from "../../utils/response";
import type { UploadAdminInput, UploadGambarInput } from "./uploads.schema";
import { statusUnggah, unggahAvatar, unggahBerkasAdmin } from "./uploads.service";

export function getUploadStatus(_req: Request, res: Response): void {
  sendSuccess(res, statusUnggah());
}

export async function postUploadAvatar(req: Request, res: Response): Promise<void> {
  const { dataUrl } = req.body as UploadGambarInput;
  const hasil = await unggahAvatar(dataUrl);
  sendSuccess(res, hasil, 201);
}

export async function postUploadAdmin(req: Request, res: Response): Promise<void> {
  const { dataUrl, folder } = req.body as UploadAdminInput;
  const hasil = await unggahBerkasAdmin(dataUrl, folder);
  sendSuccess(res, hasil, 201);
}
