-- migrate:up

-- migrations/002_auth_tokens.sql — Tablas de tokens + funciones de auth y de gestión de usuarios

-- Refresh tokens: se guarda solo el hash SHA-256 (hex) del token, nunca el token
CREATE TABLE app.refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  token_hash  CHAR(64) NOT NULL,                    -- SHA-256 en hexadecimal
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ NULL,                     -- NULL = vigente
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX refresh_tokens_hash_idx ON app.refresh_tokens (token_hash);

-- Tokens no revocados por usuario (revoke_all). El predicado no puede usar NOW():
-- PostgreSQL exige que la condición de un índice parcial sea IMMUTABLE.
CREATE INDEX idx_refresh_tokens_user_active ON app.refresh_tokens (user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_refresh_tokens_expires ON app.refresh_tokens (expires_at);   -- limpieza periódica

-- Access tokens revocados antes de expirar (logout)
CREATE TABLE app.token_blacklist (
  jti         VARCHAR(36) PRIMARY KEY,
  user_id     UUID NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_token_blacklist_expires ON app.token_blacklist (expires_at);

-- Búsqueda de usuario por email (login). Única función que retorna passwordHash.
-- No encontrado → AP404 (el service lo convierte en 401 "Credenciales inválidas").
CREATE OR REPLACE FUNCTION app.user_get_by_email(p_email varchar)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id',           u.id,
        'email',        u.email,
        'passwordHash', u.password_hash,
        'role',         u.role,
        'isActive',     u.is_active,
        'createdAt',    u.created_at,
        'updatedAt',    u.updated_at
    )
    INTO v_result
    FROM app.users u
    WHERE u.email = LOWER(TRIM(p_email)) AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404';          -- sin DETAIL: no registrar emails en logs
    END IF;

    RETURN v_result;
END;
$function$;

-- Usuario ACTIVO por id (refresh / /auth/me / payload JWT).
-- No existe, eliminado o desactivado → AP404 (el service lo convierte en 401).
CREATE OR REPLACE FUNCTION app.user_get_active_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object('id', u.id, 'email', u.email, 'role', u.role)
    INTO v_result
    FROM app.users u
    WHERE u.id = p_id AND u.is_active AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado o inactivo'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    RETURN v_result;
END;
$function$;

-- Insertar un nuevo refresh token (login / refresh). Retorna { "id": ... }.
-- Si el usuario no existe → 23503 (FK) nativo.
CREATE OR REPLACE FUNCTION app.user_refresh_token_insert(
    p_user_id    uuid,
    p_token_hash varchar,
    p_expires_at timestamptz
)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    INSERT INTO app.refresh_tokens (user_id, token_hash, expires_at)
    VALUES (p_user_id, p_token_hash, p_expires_at)
    RETURNING jsonb_build_object('id', id);
$function$;

-- Buscar un refresh token por su hash SHA-256 (refresh), incluso si está revocado:
-- un token revocado que se vuelve a usar indica posible robo (el service revoca todos).
-- No existe (nunca emitido o ya purgado) → AP404.
CREATE OR REPLACE FUNCTION app.user_refresh_token_get_by_hash(p_token_hash varchar)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id',        t.id,
        'userId',    t.user_id,
        'expiresAt', t.expires_at,
        'revokedAt', t.revoked_at
    )
    INTO v_result
    FROM app.refresh_tokens t
    WHERE t.token_hash = p_token_hash;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Refresh token no encontrado'
            USING ERRCODE = 'AP404';          -- sin DETAIL: no registrar hashes en logs
    END IF;

    RETURN v_result;
END;
$function$;

-- Revocar un refresh token específico (rotación). Retorna { "id": ... }.
-- Si ya estaba revocado (p.ej. dos refresh simultáneos con el mismo token) → AP409.
CREATE OR REPLACE FUNCTION app.user_refresh_token_revoke(p_token_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    UPDATE app.refresh_tokens
    SET revoked_at = NOW()
    WHERE id = p_token_id AND revoked_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refresh token ya utilizado'
            USING ERRCODE = 'AP409',
                  DETAIL  = format('refresh token id=%s', p_token_id);
    END IF;

    RETURN jsonb_build_object('id', p_token_id);
END;
$function$;

-- Revocar todos los refresh tokens de un usuario (logout, robo detectado, cambio de
-- contraseña, desactivación o eliminación). Retorna { "revokedCount": n } (0 no es un error).
CREATE OR REPLACE FUNCTION app.user_refresh_tokens_revoke_all(p_user_id uuid)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    WITH revoked AS (
        UPDATE app.refresh_tokens
        SET revoked_at = NOW()
        WHERE user_id = p_user_id AND revoked_at IS NULL
        RETURNING 1
    )
    SELECT jsonb_build_object('revokedCount', COUNT(*)) FROM revoked;
$function$;

-- Agregar un access token a la blacklist (logout). Idempotente. Retorna { "jti": ... }.
CREATE OR REPLACE FUNCTION app.token_blacklist_insert(
    p_jti        varchar,
    p_user_id    uuid,
    p_expires_at timestamptz
)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    INSERT INTO app.token_blacklist (jti, user_id, expires_at)
    VALUES (p_jti, p_user_id, p_expires_at)
    ON CONFLICT (jti) DO NOTHING;

    SELECT jsonb_build_object('jti', p_jti);
$function$;

-- ¿Está revocado este access token? (middleware authenticate, en cada request autenticado)
-- Retorna { "blacklisted": true | false }. Consulta por PK: O(log n).
CREATE OR REPLACE FUNCTION app.token_blacklist_exists(p_jti varchar)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    SELECT jsonb_build_object(
        'blacklisted',
        EXISTS (SELECT 1 FROM app.token_blacklist WHERE jti = p_jti)
    );
$function$;

-- Limpieza periódica (pg_cron / job diario): elimina tokens expirados.
-- Excepción documentada al soft delete: los tokens no son entidades de negocio.
-- Retorna { "blacklist": n, "refreshTokens": n } con las filas eliminadas.
CREATE OR REPLACE FUNCTION app.auth_tokens_cleanup()
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    WITH bl AS (
        DELETE FROM app.token_blacklist WHERE expires_at < NOW() RETURNING 1
    ), rt AS (
        DELETE FROM app.refresh_tokens WHERE expires_at < NOW() RETURNING 1
    )
    SELECT jsonb_build_object(
        'blacklist',     (SELECT COUNT(*) FROM bl),
        'refreshTokens', (SELECT COUNT(*) FROM rt)
    );
$function$;

-- ─── Gestión de usuarios (CRUD, solo admin) ───
-- Ninguna de estas funciones retorna passwordHash.

-- Lista de usuarios no eliminados (activos e inactivos). Retorna [] si no hay.
CREATE OR REPLACE FUNCTION app.user_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', u.id, 'email', u.email, 'role', u.role, 'isActive', u.is_active,
                'createdAt', u.created_at, 'updatedAt', u.updated_at
            )
            ORDER BY u.email
        ),
        '[]'::jsonb
    )
    FROM app.users u
    WHERE u.deleted_at IS NULL;
$function$;

-- Un usuario por id (incluye inactivos, para poder reactivarlos). No existe / eliminado → AP404.
CREATE OR REPLACE FUNCTION app.user_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id', u.id, 'email', u.email, 'role', u.role, 'isActive', u.is_active,
        'createdAt', u.created_at, 'updatedAt', u.updated_at
    )
    INTO v_result
    FROM app.users u
    WHERE u.id = p_id AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    RETURN v_result;
END;
$function$;

-- Auxiliar interna (no se expone al backend): impide dejar el sistema sin administradores.
-- Lanza AP409 si p_id es el último admin activo. Bloquea las filas de admins activos
-- (FOR UPDATE) para que dos operaciones concurrentes no puedan degradarse mutuamente.
CREATE OR REPLACE FUNCTION app.user_ensure_admin_remains(p_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    PERFORM 1 FROM app.users
    WHERE role = 'admin' AND is_active AND deleted_at IS NULL
    FOR UPDATE;

    IF EXISTS (SELECT 1 FROM app.users
               WHERE id = p_id AND role = 'admin' AND is_active AND deleted_at IS NULL)
       AND NOT EXISTS (SELECT 1 FROM app.users
                       WHERE id <> p_id AND role = 'admin' AND is_active AND deleted_at IS NULL)
    THEN
        RAISE EXCEPTION 'No se puede quitar el último administrador activo'
            USING ERRCODE = 'AP409',
                  DETAIL  = format('user id=%s', p_id);
    END IF;
END;
$function$;

-- Crear (p_id NULL) o actualizar un usuario.
--  - Crear: p_password_hash obligatorio (AP422); email activo duplicado → AP409.
--  - Actualizar: p_password_hash / p_is_active NULL = no cambiar; id inexistente → AP404;
--    email de otro usuario activo → AP409; quitar el rol admin o desactivar al último admin → AP409.
--  - Cambio de contraseña o desactivación → revoca todas las sesiones (refresh tokens).
CREATE OR REPLACE FUNCTION app.user_upsert(
    p_id            uuid,
    p_email         varchar,
    p_role          varchar,
    p_password_hash varchar DEFAULT NULL,
    p_is_active     boolean DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
    v_id    uuid;
    v_email varchar := LOWER(TRIM(p_email));
BEGIN
    IF p_id IS NULL THEN
        IF p_password_hash IS NULL THEN
            RAISE EXCEPTION 'La contraseña es requerida para crear un usuario'
                USING ERRCODE = 'AP422';
        END IF;

        INSERT INTO app.users (email, password_hash, role, is_active)
        VALUES (v_email, p_password_hash, p_role, COALESCE(p_is_active, true))
        ON CONFLICT (email) WHERE deleted_at IS NULL DO NOTHING
        RETURNING id INTO v_id;

        IF v_id IS NULL THEN
            RAISE EXCEPTION 'Ya existe un usuario con ese email'
                USING ERRCODE = 'AP409';
        END IF;
    ELSE
        IF p_role <> 'admin' OR p_is_active IS FALSE THEN
            PERFORM app.user_ensure_admin_remains(p_id);
        END IF;

        BEGIN
            UPDATE app.users
            SET email         = v_email,
                role          = p_role,
                password_hash = COALESCE(p_password_hash, password_hash),
                is_active     = COALESCE(p_is_active, is_active),
                updated_at    = NOW()
            WHERE id = p_id AND deleted_at IS NULL
            RETURNING id INTO v_id;
        EXCEPTION WHEN unique_violation THEN
            RAISE EXCEPTION 'Ya existe un usuario con ese email'
                USING ERRCODE = 'AP409';
        END;

        IF v_id IS NULL THEN
            RAISE EXCEPTION 'Usuario no encontrado'
                USING ERRCODE = 'AP404',
                      DETAIL  = format('user id=%s', p_id);
        END IF;

        IF p_password_hash IS NOT NULL OR p_is_active IS FALSE THEN
            PERFORM app.user_refresh_tokens_revoke_all(v_id);
        END IF;
    END IF;

    RETURN app.user_get_by_id(v_id);
END;
$function$;

-- Soft delete de un usuario. Revoca sus sesiones y retorna la lista actualizada.
-- No existe → AP404; último admin activo → AP409.
CREATE OR REPLACE FUNCTION app.user_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    PERFORM app.user_ensure_admin_remains(p_id);

    UPDATE app.users
    SET deleted_at = NOW()
    WHERE id = p_id AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    PERFORM app.user_refresh_tokens_revoke_all(p_id);

    RETURN app.user_get_all();
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.user_delete_by_id, app.user_upsert, app.user_ensure_admin_remains,
  app.user_get_by_id, app.user_get_all,
  app.auth_tokens_cleanup, app.token_blacklist_exists, app.token_blacklist_insert,
  app.user_refresh_tokens_revoke_all, app.user_refresh_token_revoke,
  app.user_refresh_token_get_by_hash, app.user_refresh_token_insert,
  app.user_get_active_by_id, app.user_get_by_email;
DROP TABLE IF EXISTS app.token_blacklist, app.refresh_tokens;
