import * as LeadModel from "../models/lead";
import type { PendingLead } from "../interfaces/models/lead";
import type { LeadService } from "../schemas/lead";
import { mailConfigured, sendMail } from "../utils/mailer";
import logger from "../utils/logger";

const BATCH = 20;

export const SERVICE_NAMES: Record<LeadService, string> = {
  "ductos-canaletas": "Ductos y Canaletas",
  "campanas-parrillas": "Campanas y Parrillas",
  "forros-coronaciones": "Forros y Coronaciones",
  "gabinetes-lucarnas": "Gabinetes y Lucarnas",
  general: "Hojalatería General / Otro",
};

export function buildEmail(lead: PendingLead): { subject: string; text: string } {
  const date = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeStyle: "short", timeZone: "America/Santiago" })
    .format(new Date(lead.createdAt));
  return {
    // Sin saltos de línea en el asunto: el nombre lo escribe un desconocido
    subject: `Nueva cotización: ${lead.name.replace(/\s+/g, " ")} (${SERVICE_NAMES[lead.service]})`,
    text: [
      `Nombre: ${lead.name}`,
      `Teléfono: ${lead.phone}`,
      `WhatsApp: https://wa.me/${lead.phone.replace("+", "")}`,
      `Servicio: ${SERVICE_NAMES[lead.service]}`,
      `Fecha: ${date}`,
      "",
      "Detalles:",
      lead.message || "-",
    ].join("\n"),
  };
}

/**
 * Envía las notificaciones pendientes. La solicitud ya está guardada: un fallo solo la deja
 * programada para reintento. Sin SMTP configurado no se toca nada (no consume intentos).
 */
export async function processPending(): Promise<void> {
  if (!mailConfigured()) return;
  // Se reserva de a una: con un servidor lento la reserva no vence antes de enviarla
  for (let sent = 0; sent < BATCH; sent++) {
    const [lead] = await LeadModel.claimPending(1);
    if (!lead) return;
    try {
      const { subject, text } = buildEmail(lead);
      await sendMail(subject, text);
    } catch (err) {
      logger.error({ leadId: lead.id, err: (err as Error).message }, "No se pudo enviar el correo; se reintentará");
      await LeadModel.notifyFailure(lead.id);
      continue;
    }
    await LeadModel.notifySuccess(lead.id);
  }
}

export const processPendingSafely = (): Promise<void> =>
  processPending().catch((err) => logger.error({ err }, "Falló el proceso de notificaciones"));
