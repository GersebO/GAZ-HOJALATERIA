// Refleja el jsonb de app.project_build (migrations/004_project.sql)
import type { PROJECT_SERVICES } from "../../schemas/lead";

export interface ProjectImage {
  id: string;
  url: string;
  alt: string;
}

export interface Project {
  id: string;
  slug: string;
  service: (typeof PROJECT_SERVICES)[number];
  title: string;
  material: string;
  description: string;
  images: ProjectImage[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string | null;
}
