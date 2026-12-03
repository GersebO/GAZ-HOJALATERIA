import * as LeadService from "../services/lead";
import type { LeadListInput } from "../schemas/lead";
import { handle } from "./handle";

export const create = handle((req) => LeadService.create(req.body), () => 201);
export const getAll = handle((req) => LeadService.getAll(req.query as unknown as LeadListInput));
export const updateStatus = handle((req) => LeadService.updateStatus(req.params.id as string, req.body));
export const remove = handle((req) => LeadService.remove(req.params.id as string));
