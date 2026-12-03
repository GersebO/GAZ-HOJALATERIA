// src/utils/database.ts
import pg from "pg";
import config from "./config";
import logger from "./logger";
import { mapDbError } from "./dbError";

const { Pool } = pg;

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  max: config.db.poolMax,
  idleTimeoutMillis: 30000,       // Cerrar conexiones inactivas después de 30s
  connectionTimeoutMillis: 5000,  // Fallar si no hay conexión disponible en 5s
  keepAlive: true,
  options: "-c timezone=America/Santiago",
  ssl: config.db.ssl ? { rejectUnauthorized: false } : undefined,
});

// Evento de conexión nueva al pool
pool.on("connect", () => {
  logger.debug("Nueva conexión al pool de base de datos");
});

// Manejo de errores inesperados en clientes inactivos
pool.on("error", (err) => {
  logger.error({ err }, "Error inesperado en cliente PostgreSQL inactivo");
});

// Verificación de conectividad al inicio del servidor
export async function testConnection(): Promise<void> {
  try {
    const client = await pool.connect();
    await client.query("SELECT NOW()");
    client.release();
    logger.info("Conexión a base de datos verificada correctamente");
  } catch (err) {
    logger.fatal({ err }, "No se pudo conectar a la base de datos");
    process.exit(1);
  }
}

/**
 * Ejecuta una stored function y retorna su resultado jsonb.
 *
 * Contrato con la BD (db-guide.md, sección 6):
 *  - Éxito → la función retorna jsonb; se devuelve `rows[0].data` tal cual.
 *  - Error → la función lanza una excepción con SQLSTATE; se traduce a AppError con mapDbError
 *    (AP404 → NotFoundError, 23505 → ConflictError, etc.). Errores no reconocidos se relanzan → 500.
 *
 * Es la ÚNICA forma en que los models hablan con PostgreSQL.
 */
export async function dbQuery<T>(text: string, params: unknown[] = []): Promise<T> {
  try {
    const result = await pool.query(text, params);
    return result.rows[0].data as T;
  } catch (err) {
    throw mapDbError(err);
  }
}

export default pool;
