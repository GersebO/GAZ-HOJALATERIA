-- migrate:up

-- migrations/004_project.sql — Trabajos de la galería y sus fotos

CREATE TABLE app.project (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(80) NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  service     VARCHAR(30) NOT NULL
                CHECK (service IN ('ductos-canaletas', 'campanas-parrillas', 'forros-coronaciones', 'gabinetes-lucarnas')),
  title       VARCHAR(80) NOT NULL CHECK (title <> ''),
  material    VARCHAR(80) NOT NULL DEFAULT '',
  description VARCHAR(500) NOT NULL DEFAULT '',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NULL,
  deleted_at  TIMESTAMPTZ NULL
);
CREATE UNIQUE INDEX project_slug_idx ON app.project (slug);

CREATE TABLE app.project_image (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES app.project(id),
  url         VARCHAR(255) NOT NULL,
  alt         VARCHAR(160) NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NULL,
  deleted_at  TIMESTAMPTZ NULL
);
CREATE INDEX project_image_project_idx ON app.project_image (project_id) WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION app.project_build(p_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'service', p.service, 'title', p.title,
    'material', p.material, 'description', p.description,
    'images', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', i.id, 'url', i.url, 'alt', i.alt)
                       ORDER BY i.sort_order, i.created_at)
      FROM app.project_image i
      WHERE i.project_id = p.id AND i.deleted_at IS NULL
    ), '[]'::jsonb),
    'isActive', p.is_active, 'sortOrder', p.sort_order,
    'createdAt', p.created_at, 'updatedAt', p.updated_at
  )
  FROM app.project p
  WHERE p.id = p_id;
$function$;

-- Galería pública: solo trabajos visibles.
CREATE OR REPLACE FUNCTION app.project_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.project_build(p.id) ORDER BY p.sort_order, p.created_at DESC), '[]'::jsonb)
  FROM app.project p
  WHERE p.deleted_at IS NULL AND p.is_active;
$function$;

-- Panel: incluye los ocultos.
CREATE OR REPLACE FUNCTION app.project_get_all_admin()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.project_build(p.id) ORDER BY p.sort_order, p.created_at DESC), '[]'::jsonb)
  FROM app.project p
  WHERE p.deleted_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION app.project_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM app.project WHERE id = p_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('project id=%s', p_id);
  END IF;
  RETURN app.project_build(p_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.project_get_by_slug(p_slug varchar)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_id uuid;
BEGIN
  SELECT id INTO v_id FROM app.project
  WHERE slug = LOWER(TRIM(p_slug)) AND is_active AND deleted_at IS NULL;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('project slug=%s', p_slug);
  END IF;
  RETURN app.project_build(v_id);
END;
$function$;

-- p_id NULL = crear (un slug eliminado se reactiva; uno activo → AP409); p_id presente = actualizar.
CREATE OR REPLACE FUNCTION app.project_upsert(
  p_id uuid, p_slug varchar, p_service varchar, p_title varchar, p_material varchar,
  p_description varchar, p_is_active boolean, p_sort_order integer
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
  v_id   uuid;
  v_slug varchar := LOWER(TRIM(p_slug));
BEGIN
  IF p_id IS NULL THEN
    INSERT INTO app.project AS t (slug, service, title, material, description, is_active, sort_order)
    VALUES (v_slug, p_service, TRIM(p_title), TRIM(p_material), TRIM(p_description), p_is_active, p_sort_order)
    ON CONFLICT (slug) DO UPDATE
      SET service = EXCLUDED.service, title = EXCLUDED.title, material = EXCLUDED.material,
          description = EXCLUDED.description, is_active = EXCLUDED.is_active,
          sort_order = EXCLUDED.sort_order, deleted_at = NULL, updated_at = now()
      WHERE t.deleted_at IS NOT NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Ya existe un trabajo con ese identificador (slug)'
        USING ERRCODE = 'AP409', DETAIL = format('slug=%s', v_slug);
    END IF;
  ELSE
    UPDATE app.project
    SET slug = v_slug, service = p_service, title = TRIM(p_title), material = TRIM(p_material),
        description = TRIM(p_description), is_active = p_is_active, sort_order = p_sort_order,
        updated_at = now()
    WHERE id = p_id AND deleted_at IS NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Trabajo no encontrado'
        USING ERRCODE = 'AP404', DETAIL = format('project id=%s', p_id);
    END IF;
  END IF;

  RETURN app.project_get_by_id(v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.project_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.project SET deleted_at = now() WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('project id=%s', p_id);
  END IF;
  RETURN app.project_get_all_admin();
END;
$function$;

CREATE OR REPLACE FUNCTION app.project_image_insert(p_project_id uuid, p_url varchar, p_alt varchar)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  PERFORM 1 FROM app.project WHERE id = p_project_id AND deleted_at IS NULL FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('project id=%s', p_project_id);
  END IF;

  IF (SELECT COUNT(*) FROM app.project_image WHERE project_id = p_project_id AND deleted_at IS NULL) >= 8 THEN
    RAISE EXCEPTION 'Cada trabajo admite hasta 8 fotos'
      USING ERRCODE = 'AP422', DETAIL = format('project id=%s', p_project_id);
  END IF;

  INSERT INTO app.project_image (project_id, url, alt, sort_order)
  SELECT p_project_id, p_url, p_alt, COALESCE(MAX(sort_order), 0) + 1
  FROM app.project_image WHERE project_id = p_project_id;

  RETURN app.project_get_by_id(p_project_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.project_image_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_project_id uuid;
BEGIN
  UPDATE app.project_image SET deleted_at = now()
  WHERE id = p_id AND deleted_at IS NULL
  RETURNING project_id INTO v_project_id;

  IF v_project_id IS NULL THEN
    RAISE EXCEPTION 'Foto no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('project_image id=%s', p_id);
  END IF;
  RETURN app.project_get_by_id(v_project_id);
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.project_image_delete_by_id, app.project_image_insert, app.project_delete_by_id, app.project_upsert,
  app.project_get_by_slug, app.project_get_by_id, app.project_get_all_admin, app.project_get_all, app.project_build;
DROP TABLE IF EXISTS app.project_image, app.project;
