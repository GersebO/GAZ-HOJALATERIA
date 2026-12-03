import { z } from "zod";
import { slug } from "./common";
import { PROJECT_SERVICES } from "./lead";

export const upsertProjectSchema = z.object({
  id: z.string().uuid().optional(),
  slug,
  service: z.enum(PROJECT_SERVICES),
  title: z.string().trim().min(1, "El título es obligatorio").max(80),
  material: z.string().trim().max(80).default(""),
  description: z.string().trim().max(500).default(""),
  isActive: z.boolean().default(true),
  sortOrder: z.number({ error: "Ingrese un número" }).int().min(0).max(10_000).default(0),
});

export const uploadImageSchema = z.object({
  alt: z.string().trim().max(160).default(""),
});

export type UpsertProjectInput = z.infer<typeof upsertProjectSchema>;
