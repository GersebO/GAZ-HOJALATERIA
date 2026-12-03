import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth";
import { uploadImage } from "../middlewares/uploadImage";
import { validateRequest } from "../middlewares/validateRequest";
import { uploadImageSchema, upsertProjectSchema } from "../schemas/project";
import * as ProjectController from "../controllers/project";

const router = Router();

// Públicos (galería): solo trabajos visibles
router.get("/getAll", ProjectController.getAll);
router.get("/getBySlug/:slug", ProjectController.getBySlug);

// Administración
router.get("/getAllAdmin", authenticate, authorize("admin"), ProjectController.getAllAdmin);
router.post("/upsert", authenticate, authorize("admin"), validateRequest(upsertProjectSchema), ProjectController.upsert);
router.delete("/remove/:id", authenticate, authorize("admin"), ProjectController.remove);
router.post(
  "/uploadImage/:id",
  authenticate,
  authorize("admin"),
  uploadImage,
  validateRequest(uploadImageSchema),
  ProjectController.uploadImage,
);
router.delete("/removeImage/:id", authenticate, authorize("admin"), ProjectController.removeImage);

export default router;
