// src/store/interfaces/response.interface.ts
//
// CONTRATO DE API — debe estar sincronizado con: api/src/interfaces/response.ts (ApiResponse)
// Formato estándar de todas las respuestas del backend:
//   { success: true,  data: T,    error: null,  requestId?: string }        → éxito (2xx)
//   { success: false, data: null, error: "msg", details?: IFieldError[] }   → error (4xx/5xx)
//
// `error` es siempre un string para el usuario. `details` solo viene en errores de validación (400).
// Si el backend cambia este formato, actualizar esta interfaz de inmediato.
// T es el tipo del campo `data`. Ejemplo: IDataResponse<IUser[]>
export interface IFieldError {
  field: string     // ruta del campo, ej. "email"
  message: string
}

export interface IDataResponse<T = unknown> {
  success: boolean
  data: T | null
  error: string | null
  details?: IFieldError[]
  requestId?: string
}

// Roles disponibles en el sistema.
// SINCRONIZAR con: api/src/interfaces/response.ts → UserRole (fuente de verdad del backend)
// Si se agrega un rol en el backend, agregarlo aquí también.
export type UserRole = 'admin' | 'editor' | 'viewer'
