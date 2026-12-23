import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import {
  getUploadStatus,
  postUploadAdmin,
  postUploadAvatar,
} from "./uploads.controller";
import { uploadAdminSchema, uploadGambarSchema } from "./uploads.schema";

export const uploadRoutes = Router();

uploadRoutes.use(authenticate);
uploadRoutes.get("/status", getUploadStatus);
uploadRoutes.post("/avatar", validate(uploadGambarSchema), postUploadAvatar);

export const adminUploadRoutes = Router();

adminUploadRoutes.use(authenticate);
adminUploadRoutes.use(authorize("ADMIN"));
adminUploadRoutes.post("/", validate(uploadAdminSchema), postUploadAdmin);
