import { z } from "zod";

export const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use el formato AAAA-MM-DD").refine((v) => {
  const date = new Date(`${v}T00:00:00Z`); // 2026-02-31 se "corre" a marzo: se rechaza
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(v);
}, "Fecha inválida");

export const idParams = z.object({ id: z.string().uuid("Identificador inválido") });

export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use solo minúsculas, números y guiones");

export const slugParams = z.object({ slug });
