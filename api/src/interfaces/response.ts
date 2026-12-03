// src/interfaces/response.ts
//
// CONTRATO DE API — este formato debe estar sincronizado con: src/utils/sendResponse.ts
// Formato estándar de todas las respuestas del backend:
//   { success: true,  data: T,    error: null,  requestId?: string }               → éxito
//   { success: false, data: null, error: "msg", details?: FieldError[] }            → error
//
// `error` es SIEMPRE un string legible para el usuario. `details` solo aparece en errores
// de validación (400 de Zod) e indica el error de cada campo del formulario.
// El frontend espera exactamente esta estructura. No modificar sin coordinar con frontend-guide.
export interface FieldError {
  field: string;    // ruta del campo, ej. "email" o "items.0.price"
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  details?: FieldError[];
  requestId?: string;
}

// Roles disponibles en el sistema.
// FUENTE DE VERDAD: este tipo es el autoritativo en el backend.
// Sincronizar con: frontend → src/store/interfaces/response.interface.ts → UserRole
// Si se agrega un rol aquí, debe agregarse también en el frontend y en la BD (ENUM o CHECK).
export type UserRole = "admin" | "editor" | "viewer";
