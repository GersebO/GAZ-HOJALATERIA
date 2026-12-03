import * as ProjectService from "../services/project";
import { ValidationError } from "../utils/errors";
import { createdOrUpdated, handle } from "./handle";

export const getAll = handle(() => ProjectService.getAll());
export const getAllAdmin = handle(() => ProjectService.getAllAdmin());
export const getBySlug = handle((req) => ProjectService.getBySlug(req.params.slug as string));
export const upsert = handle((req) => ProjectService.upsert(req.body), createdOrUpdated);
export const remove = handle((req) => ProjectService.remove(req.params.id as string));

export const uploadImage = handle(async (req) => {
  if (!req.file) throw new ValidationError("Adjunta una foto en el campo 'image'");
  return ProjectService.addImage(req.params.id as string, req.file.buffer, req.body.alt);
}, () => 201);

export const removeImage = handle((req) => ProjectService.removeImage(req.params.id as string));
