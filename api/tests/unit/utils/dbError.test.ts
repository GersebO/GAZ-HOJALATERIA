// tests/unit/utils/dbError.test.ts
import { describe, it, expect } from "vitest";
import { mapDbError } from "../../../src/utils/dbError";
import { NotFoundError, ConflictError, ValidationError } from "../../../src/utils/errors";

const pgError = (code: string, message = "msg", extra: object = {}) =>
  Object.assign(new Error(message), { code, ...extra });

describe("mapDbError", () => {
  it("AP404 → NotFoundError con el mensaje de la stored function", () => {
    const err = mapDbError(pgError("AP404", "Área no encontrada"));
    expect(err).toBeInstanceOf(NotFoundError);
    expect((err as NotFoundError).message).toBe("Área no encontrada");
  });

  it("AP409 → ConflictError, AP422 → ValidationError", () => {
    expect(mapDbError(pgError("AP409"))).toBeInstanceOf(ConflictError);
    expect(mapDbError(pgError("AP422"))).toBeInstanceOf(ValidationError);
  });

  it("23505 → ConflictError con mensaje genérico (no expone el constraint)", () => {
    const err = mapDbError(
      pgError("23505", 'duplicate key value violates unique constraint "area_name_idx"', {
        constraint: "area_name_idx",
      }),
    ) as ConflictError;
    expect(err).toBeInstanceOf(ConflictError);
    expect(err.message).toBe("El registro ya existe");
  });

  it("22P02 → ValidationError", () => {
    expect(mapDbError(pgError("22P02"))).toBeInstanceOf(ValidationError);
  });

  it("código desconocido → retorna el error original (500)", () => {
    const original = pgError("42703", 'column "nme" does not exist');
    expect(mapDbError(original)).toBe(original);
  });

  it("error sin code (ej. timeout de conexión) → retorna el error original", () => {
    const original = new Error("Connection terminated");
    expect(mapDbError(original)).toBe(original);
  });
});
