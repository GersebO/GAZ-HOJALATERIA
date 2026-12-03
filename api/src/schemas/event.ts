import { z } from "zod";
import { day, slug } from "./common";

// strictObject: cualquier campo extra (p. ej. datos personales) se rechaza
export const registerEventSchema = z.strictObject({
  type: z.enum(["whatsapp_click", "form_submit", "detail_open"]),
  origin: z.enum(["hero", "service", "project", "form", "floating", "footer"]),
  slug: slug.nullable().default(null),
});

export const eventSummarySchema = z.object({
  from: day.optional(),
  to: day.optional(),
});

export type RegisterEventInput = z.infer<typeof registerEventSchema>;
