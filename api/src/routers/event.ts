import { Router } from "express";
import { authenticate } from "../middlewares/auth";
import { eventLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { eventSummarySchema, registerEventSchema } from "../schemas/event";
import * as EventController from "../controllers/event";

const router = Router();

router.post("/register", eventLimiter, validateRequest(registerEventSchema), EventController.register);
router.get("/getSummary", authenticate, validateRequest(eventSummarySchema, "query"), EventController.getSummary);

export default router;
