import { dbQuery } from "../utils/database";
import * as queries from "../queries/project";
import type { Project } from "../interfaces/models/project";
import type { UpsertProjectInput } from "../schemas/project";

export const getAll = (): Promise<Project[]> => dbQuery(queries.getAll);
export const getAllAdmin = (): Promise<Project[]> => dbQuery(queries.getAllAdmin);
export const getBySlug = (slug: string): Promise<Project> => dbQuery(queries.getBySlug, [slug]);

export const upsert = (input: UpsertProjectInput): Promise<Project> =>
  dbQuery(queries.upsert, [
    input.id ?? null, input.slug, input.service, input.title, input.material,
    input.description, input.isActive, input.sortOrder,
  ]);

export const remove = (id: string): Promise<Project[]> => dbQuery(queries.remove, [id]);

export const insertImage = (projectId: string, url: string, alt: string): Promise<Project> =>
  dbQuery(queries.insertImage, [projectId, url, alt]);

export const removeImage = (imageId: string): Promise<Project> => dbQuery(queries.removeImage, [imageId]);
