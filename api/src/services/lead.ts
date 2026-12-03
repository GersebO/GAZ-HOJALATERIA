import { randomUUID } from "crypto";
import * as LeadModel from "../models/lead";
import * as NotificationService from "./notification";
import type { Lead, LeadPage, LeadReceipt } from "../interfaces/models/lead";
import type { CreateLeadInput, LeadListInput, UpdateLeadStatusInput } from "../schemas/lead";

export async function create(input: CreateLeadInput): Promise<LeadReceipt> {
  // Spam: se responde igual que a una persona, pero no se guarda ni se notifica
  if (input.website.trim()) return { id: randomUUID(), status: "nuevo", createdAt: new Date().toISOString() };
  const receipt = await LeadModel.insert(input);
  void NotificationService.processPendingSafely(); // la respuesta no espera al servidor de correo
  return receipt;
}

export const getAll = (filters: LeadListInput): Promise<LeadPage> => LeadModel.getAll(filters);
export const updateStatus = (id: string, input: UpdateLeadStatusInput): Promise<Lead> => LeadModel.updateStatus(id, input);
export const remove = (id: string): Promise<{ id: string }> => LeadModel.remove(id);
