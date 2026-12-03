import { dbQuery } from "../utils/database";
import * as queries from "../queries/lead";
import type { LeadPage, Lead, LeadReceipt, PendingLead } from "../interfaces/models/lead";
import type { CreateLeadInput, LeadListInput, UpdateLeadStatusInput } from "../schemas/lead";

export const insert = (input: CreateLeadInput): Promise<LeadReceipt> =>
  dbQuery(queries.insert, [input.name, input.phone, input.service, input.message]);

export const getAll = (f: LeadListInput): Promise<LeadPage> =>
  dbQuery(queries.getAll, [f.status ?? null, f.service ?? null, f.from ?? null, f.to ?? null, f.page, f.pageSize]);

export const updateStatus = (id: string, input: UpdateLeadStatusInput): Promise<Lead> =>
  dbQuery(queries.updateStatus, [id, input.status, input.note ?? null]);

export const remove = (id: string): Promise<{ id: string }> => dbQuery(queries.remove, [id]);
export const claimPending = (limit: number): Promise<PendingLead[]> => dbQuery(queries.claimPending, [limit]);
export const notifySuccess = (id: string): Promise<{ id: string }> => dbQuery(queries.notifySuccess, [id]);
export const notifyFailure = (id: string): Promise<{ id: string }> => dbQuery(queries.notifyFailure, [id]);
