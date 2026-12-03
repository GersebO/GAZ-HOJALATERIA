import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth";
import { uploadImage } from "../middlewares/uploadImage";
import { validateRequest } from "../middlewares/validateRequest";
import { idParams, slugParams } from "../schemas/common";
import { uploadImageSchema, upsertProjectSchema } from "../schemas/project";
import * as ProjectController from "../controllers/project";

const router = Router();

// Públicos (galería): solo trabajos visibles
router.get("/getAll", ProjectController.getAll);
router.get("/getBySlug/:slug", validateRequest(slugParams, "params"), ProjectController.getBySlug);

// Administración
router.get("/getAllAdmin", authenticate, authorize("admin"), ProjectController.getAllAdmin);
router.post("/upsert", authenticate, authorize("admin"), validateRequest(upsertProjectSchema), ProjectController.upsert);
router.delete("/remove/:id", authenticate, authorize("admin"), validateRequest(idParams, "params"), ProjectController.remove);
router.post(
  "/uploadImage/:id",
  authenticate,
  authorize("admin"),
  validateRequest(idParams, "params"),
  uploadImage,
  validateRequest(uploadImageSchema),
  ProjectController.uploadImage,
);
router.delete("/removeImage/:id", authenticate, authorize("admin"), validateRequest(idParams, "params"), ProjectController.removeImage);

export default router;
