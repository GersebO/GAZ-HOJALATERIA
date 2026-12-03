// Registra todas las rutas de la API bajo /api/v1
import { Router } from "express";
import authRouter from "./auth";
import leadRouter from "./lead";
import projectRouter from "./project";
import eventRouter from "./event";

const router = Router();

router.use("/auth", authRouter);
router.use("/leads", leadRouter);
router.use("/projects", projectRouter);
router.use("/events", eventRouter);

export default router;
