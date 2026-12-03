-- migrate:up

-- migrations/007_project_cleanup.sql — Quitar un trabajo también quita sus fotos
-- (al reutilizar su identificador no deben reaparecer) y la medición ignora trabajos eliminados.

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

  UPDATE app.project_image SET deleted_at = now() WHERE project_id = p_id AND deleted_at IS NULL;
  RETURN app.project_get_all_admin();
END;
$function$;

UPDATE app.project_image i SET deleted_at = now()
FROM app.project p
WHERE p.id = i.project_id AND p.deleted_at IS NOT NULL AND i.deleted_at IS NULL;

CREATE OR REPLACE FUNCTION app.event_register(p_type varchar, p_origin varchar, p_slug varchar)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  INSERT INTO app.event (type, origin, slug)
  -- Solo se guarda un slug que exista: no se admite texto libre (podría traer datos personales)
  VALUES (p_type, p_origin, (SELECT slug FROM app.project WHERE slug = p_slug AND deleted_at IS NULL))
  RETURNING jsonb_build_object('id', id);
$function$;

-- migrate:down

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

CREATE OR REPLACE FUNCTION app.event_register(p_type varchar, p_origin varchar, p_slug varchar)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  INSERT INTO app.event (type, origin, slug)
  VALUES (p_type, p_origin, (SELECT slug FROM app.project WHERE slug = p_slug))
  RETURNING jsonb_build_object('id', id);
$function$;
