// Refleja el jsonb de app.lead_* (migrations/003_lead.sql)
import type { LeadService, LeadStatus } from "../../schemas/lead";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  service: LeadService;
  message: string;
  status: LeadStatus;
  note: string;
  notifyStatus: "pending" | "sent";
  notifyAttempts: number;
  notifiedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export type LeadReceipt = Pick<Lead, "id" | "status" | "createdAt">;
export type PendingLead = Pick<Lead, "id" | "name" | "phone" | "service" | "message" | "createdAt">;

export interface LeadPage {
  items: Lead[];
  total: number;
  page: number;
  pageSize: number;
}
