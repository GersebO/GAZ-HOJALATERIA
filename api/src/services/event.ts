import * as EventModel from "../models/event";
import type { EventSummary } from "../interfaces/models/event";
import type { RegisterEventInput } from "../schemas/event";

const SUMMARY_DAYS = 30;

const santiagoDay = (date: Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(date);

export const register = (input: RegisterEventInput): Promise<{ id: string }> => EventModel.register(input);

/** Sin fechas: últimos 30 días, incluido hoy, en hora de Chile. */
export function getSummary(from?: string, to?: string): Promise<EventSummary> {
  const end = to ?? santiagoDay(new Date());
  const start = from ?? santiagoDay(new Date(Date.parse(`${end}T12:00:00Z`) - (SUMMARY_DAYS - 1) * 86_400_000));
  return EventModel.getSummary(start, end);
}
