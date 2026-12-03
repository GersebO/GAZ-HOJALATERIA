// src/routers/auth.ts
// No tiene /register. Los usuarios se crean vía /users/upsert (protegido por admin).
import { Router } from "express";
import { authenticate } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimiter";  // authLimiter vive en rateLimiter, no en auth
import { validateRequest } from "../middlewares/validateRequest";
import { loginSchema } from "../schemas/auth";
import * as AuthController from "../controllers/auth";

const router = Router();

// authLimiter solo en login: protección contra brute force
router.post("/login", authLimiter, validateRequest(loginSchema, "body"), AuthController.login);

// /refresh lee el token de la cookie httpOnly, no del body
router.post("/refresh", AuthController.refresh);

// logout requiere estar autenticado
router.post("/logout", authenticate, AuthController.logout);

// me retorna el perfil del usuario autenticado
router.get("/me", authenticate, AuthController.me);

export default router;
