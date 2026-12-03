import * as ProjectModel from "../models/project";
import type { Project } from "../interfaces/models/project";
import type { UpsertProjectInput } from "../schemas/project";
import { toWebp } from "../utils/image";
import { deleteImage, saveImage } from "../utils/storage";

export const getAll = (): Promise<Project[]> => ProjectModel.getAll();
export const getAllAdmin = (): Promise<Project[]> => ProjectModel.getAllAdmin();
export const getBySlug = (slug: string): Promise<Project> => ProjectModel.getBySlug(slug);
export const upsert = (input: UpsertProjectInput): Promise<Project> => ProjectModel.upsert(input);
export const remove = (id: string): Promise<Project[]> => ProjectModel.remove(id);

export async function addImage(projectId: string, file: Buffer, alt: string): Promise<Project> {
  const url = await saveImage(await toWebp(file));
  try {
    return await ProjectModel.insertImage(projectId, url, alt);
  } catch (err) {
    await deleteImage(url); // no dejar archivos huérfanos si la BD rechaza la foto
    throw err;
  }
}

// Soft delete: el archivo se conserva, como el registro
export const removeImage = (imageId: string): Promise<Project> => ProjectModel.removeImage(imageId);
