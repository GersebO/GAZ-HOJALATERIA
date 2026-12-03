import { dbQuery } from "../utils/database";
import * as queries from "../queries/event";
import type { EventSummary } from "../interfaces/models/event";
import type { RegisterEventInput } from "../schemas/event";

export const register = (input: RegisterEventInput): Promise<{ id: string }> =>
  dbQuery(queries.register, [input.type, input.origin, input.slug]);

export const getSummary = (from: string, to: string): Promise<EventSummary> =>
  dbQuery(queries.getSummary, [from, to]);
