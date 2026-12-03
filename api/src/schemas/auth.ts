// src/schemas/auth.ts
import { z } from "zod";

export const loginSchema = z.object({
  // trim() y toLowerCase() ANTES de email(): Zod aplica las validaciones en orden, y con
  // " Ana@X.cl " el email() fallaría por los espacios antes de llegar a limpiarlos.
  email: z.string().trim().toLowerCase().email("El email no es válido").max(255),
  password: z.string().min(1, "La contraseña es requerida"),
});

export type LoginInput = z.infer<typeof loginSchema>;
