import { z } from "zod";
import { day } from "./common";

export const PROJECT_SERVICES = ["ductos-canaletas", "campanas-parrillas", "forros-coronaciones", "gabinetes-lucarnas"] as const;
export const LEAD_SERVICES = [...PROJECT_SERVICES, "general"] as const;
export const LEAD_STATUSES = ["nuevo", "contactado", "cotizado", "ganado", "perdido"] as const;
export type LeadService = (typeof LEAD_SERVICES)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Acepta "9 1234 5678", "569..." o "+56 9 ..." y lo deja como +569XXXXXXXX. */
const phone = z
  .string({ error: "Ingrese su teléfono" })
  .max(30)
  .transform((value) => value.replace(/[\s().-]/g, ""))
  .refine((value) => /^(\+?56)?9\d{8}$/.test(value), "Escriba un celular chileno, ej: +56 9 1234 5678")
  .transform((value) => `+56${value.slice(-9)}`);

export const createLeadSchema = z.object({
  name: z.string({ error: "Ingrese su nombre" }).trim().min(2, "Escriba al menos 2 caracteres").max(80, "Máximo 80 caracteres"),
  phone,
  service: z.enum(LEAD_SERVICES).default("general"),
  message: z.string().trim().max(1000, "Máximo 1.000 caracteres").default(""),
  website: z.string().max(200).default(""), // campo trampa: una persona lo deja vacío
});

export const leadListSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  service: z.enum(LEAD_SERVICES).optional(),
  from: day.optional(),
  to: day.optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
  note: z.string().trim().max(1000, "Máximo 1.000 caracteres").optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type LeadListInput = z.infer<typeof leadListSchema>;
export type UpdateLeadStatusInput = z.infer<typeof updateLeadStatusSchema>;
