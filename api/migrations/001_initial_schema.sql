-- migrate:up

-- migrations/001_initial_schema.sql

-- Crear schema de la aplicación
CREATE SCHEMA IF NOT EXISTS app;

-- Tabla de usuarios
-- Nombre en plural por excepción documentada: "user" es palabra reservada en PostgreSQL (db-guide.md, sección 2)
CREATE TABLE app.users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) NOT NULL,              -- siempre LOWER(TRIM()) (lo aplican las funciones)
  password_hash VARCHAR(255) NOT NULL,              -- bcrypt, calculado por el backend
  role          VARCHAR(50) NOT NULL DEFAULT 'viewer'
                  CHECK (role IN ('admin', 'editor', 'viewer')),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NULL,                   -- NULL = nunca modificado
  deleted_at    TIMESTAMPTZ NULL                    -- NULL = activo (soft delete)
);

-- Email único solo entre usuarios NO eliminados:
-- el email de un usuario eliminado puede volver a registrarse.
CREATE UNIQUE INDEX users_email_active_idx ON app.users (email) WHERE deleted_at IS NULL;

-- migrate:down

DROP TABLE IF EXISTS app.users;
DROP SCHEMA IF EXISTS app;
