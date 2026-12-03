// src/utils/dbError.ts
import { AppError, NotFoundError, ConflictError, ValidationError } from "./errors";
import logger from "./logger";

// Forma del error que entrega node-pg (subset de DatabaseError)
interface PgError {
  code?: string;        // SQLSTATE: "AP404", "23505", ...
  message: string;      // mensaje principal
  detail?: string;      // información adicional (solo para logs)
  constraint?: string;  // constraint violado (errores de integridad)
  table?: string;
  schema?: string;
}

function isPgError(err: unknown): err is PgError {
  return typeof err === "object" && err !== null && typeof (err as PgError).code === "string";
}

/**
 * Convierte un error de PostgreSQL en un AppError.
 *
 * - Códigos propios (clase AP): el mensaje fue escrito para el usuario en la stored function → se usa tal cual.
 * - Códigos nativos (23xxx, 22xxx): el mensaje contiene nombres de tablas/constraints → se reemplaza
 *   por uno genérico; el detalle original queda en el log.
 * - Cualquier otro error se retorna sin cambios → errorHandler responde 500.
 */
export function mapDbError(err: unknown): unknown {
  if (err instanceof AppError || !isPgError(err)) return err;

  const { code, message, detail, constraint, table } = err;

  switch (code) {
    // ─── Códigos propios (RAISE EXCEPTION ... USING ERRCODE) ───
    case "AP404": return new NotFoundError(message);
    case "AP409": return new ConflictError(message);
    case "AP422": return new ValidationError(message);
  }

  // ─── Códigos nativos: log con el detalle técnico, mensaje genérico al cliente ───
  const nativeLog = { code, detail, constraint, table };

  switch (code) {
    case "23505": // unique_violation
      logger.warn(nativeLog, "Violación de unicidad en BD");
      return new ConflictError("El registro ya existe");
    case "23503": // foreign_key_violation
      logger.warn(nativeLog, "Violación de FK en BD");
      return new ConflictError("Referencia a un registro inexistente o en uso");
    case "23502": // not_null_violation
    case "23514": // check_violation
    case "22P02": // invalid_text_representation (uuid, número, booleano mal formado)
    case "22001": // string_data_right_truncation
      logger.warn(nativeLog, "Dato inválido rechazado por la BD");
      return new ValidationError("Datos inválidos");
    default:
      return err; // bug o infraestructura → 500 (errorHandler loguea el stack completo)
  }
}
