-- migrate:up

-- migrations/005_event.sql — Medición de clics a WhatsApp y envíos del formulario, sin datos personales

CREATE TABLE app.event (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        VARCHAR(30) NOT NULL CHECK (type IN ('whatsapp_click', 'form_submit', 'detail_open')),
  origin      VARCHAR(30) NOT NULL
                CHECK (origin IN ('hero', 'service', 'project', 'form', 'floating', 'footer')),
  slug        VARCHAR(80) NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NULL,
  deleted_at  TIMESTAMPTZ NULL
);
CREATE INDEX event_created_idx ON app.event (created_at) WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION app.event_register(p_type varchar, p_origin varchar, p_slug varchar)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  INSERT INTO app.event (type, origin, slug)
  -- Solo se guarda un slug que exista: no se admite texto libre (podría traer datos personales)
  VALUES (p_type, p_origin, (SELECT slug FROM app.project WHERE slug = p_slug))
  RETURNING jsonb_build_object('id', id);
$function$;

-- Totales entre dos fechas (inclusive), en hora de la sesión (America/Santiago).
CREATE OR REPLACE FUNCTION app.event_get_summary(p_from date, p_to date)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
  IF p_from > p_to THEN
    RAISE EXCEPTION 'La fecha inicial no puede ser posterior a la final'
      USING ERRCODE = 'AP422', DETAIL = format('from=%s to=%s', p_from, p_to);
  END IF;

  SELECT jsonb_build_object(
    'from', p_from,
    'to', p_to,
    'whatsappClicks', COUNT(*) FILTER (WHERE type = 'whatsapp_click'),
    'formSubmits', COUNT(*) FILTER (WHERE type = 'form_submit'),
    'detailOpens', COUNT(*) FILTER (WHERE type = 'detail_open')
  )
  INTO v_result
  FROM app.event
  WHERE deleted_at IS NULL AND created_at >= p_from AND created_at < p_to + 1;

  RETURN v_result;
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS app.event_get_summary, app.event_register;
DROP TABLE IF EXISTS app.event;
