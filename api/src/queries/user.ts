// src/queries/user.ts
// ─── Autenticación ───
export const cleanupTokens = "SELECT app.auth_tokens_cleanup() AS data";
export const getByEmail = `SELECT app.user_get_by_email($1) AS data`;
export const getActiveById = `SELECT app.user_get_active_by_id($1) AS data`;
export const insertRefreshToken = `SELECT app.user_refresh_token_insert($1, $2, $3) AS data`;
export const getRefreshTokenByHash = `SELECT app.user_refresh_token_get_by_hash($1) AS data`;
export const revokeRefreshToken = `SELECT app.user_refresh_token_revoke($1) AS data`;
export const revokeAllRefreshTokens = `SELECT app.user_refresh_tokens_revoke_all($1) AS data`;
export const blacklistToken = `SELECT app.token_blacklist_insert($1, $2, $3) AS data`;
export const isTokenBlacklisted = `SELECT app.token_blacklist_exists($1) AS data`;

// ─── Gestión de usuarios (CRUD, sección 12.6) ───
export const getAll = `SELECT app.user_get_all() AS data`;
export const getById = `SELECT app.user_get_by_id($1) AS data`;
export const upsert = `SELECT app.user_upsert($1, $2, $3, $4, $5) AS data`; // id, email, role, passwordHash, isActive
export const remove = `SELECT app.user_delete_by_id($1) AS data`;
