import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth";
import { leadLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { idParams } from "../schemas/common";
import { createLeadSchema, leadListSchema, updateLeadStatusSchema } from "../schemas/lead";
import * as LeadController from "../controllers/lead";

const router = Router();

// Público (formulario de la landing)
router.post("/create", leadLimiter, validateRequest(createLeadSchema), LeadController.create);

// Administración: contiene datos personales
router.get("/getAll", authenticate, authorize("admin"), validateRequest(leadListSchema, "query"), LeadController.getAll);
router.post("/updateStatus/:id", authenticate, authorize("admin"), validateRequest(idParams, "params"), validateRequest(updateLeadStatusSchema), LeadController.updateStatus);
router.delete("/remove/:id", authenticate, authorize("admin"), validateRequest(idParams, "params"), LeadController.remove);

export default router;
