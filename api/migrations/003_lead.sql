-- migrate:up

-- migrations/003_lead.sql — Solicitudes de cotización y control de su notificación por correo

CREATE TABLE app.lead (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(80) NOT NULL,
  phone           VARCHAR(12) NOT NULL,                  -- +569XXXXXXXX ('' si los datos fueron eliminados)
  service         VARCHAR(30) NOT NULL DEFAULT 'general'
                    CHECK (service IN ('ductos-canaletas', 'campanas-parrillas', 'forros-coronaciones', 'gabinetes-lucarnas', 'general')),
  message         VARCHAR(1000) NOT NULL DEFAULT '',
  status          VARCHAR(20) NOT NULL DEFAULT 'nuevo'
                    CHECK (status IN ('nuevo', 'contactado', 'cotizado', 'ganado', 'perdido')),
  note            VARCHAR(1000) NOT NULL DEFAULT '',
  notify_status   VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (notify_status IN ('pending', 'sent')),
  notify_attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notified_at     TIMESTAMPTZ NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NULL,
  deleted_at      TIMESTAMPTZ NULL
);
CREATE INDEX lead_created_idx ON app.lead (created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX lead_pending_idx ON app.lead (next_attempt_at) WHERE deleted_at IS NULL AND notify_status = 'pending';

CREATE OR REPLACE FUNCTION app.lead_build(p_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', l.id, 'name', l.name, 'phone', l.phone, 'service', l.service, 'message', l.message,
    'status', l.status, 'note', l.note,
    'notifyStatus', l.notify_status, 'notifyAttempts', l.notify_attempts, 'notifiedAt', l.notified_at,
    'createdAt', l.created_at, 'updatedAt', l.updated_at
  )
  FROM app.lead l
  WHERE l.id = p_id;
$function$;

CREATE OR REPLACE FUNCTION app.lead_insert(p_name varchar, p_phone varchar, p_service varchar, p_message varchar)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  INSERT INTO app.lead (name, phone, service, message)
  VALUES (TRIM(p_name), p_phone, p_service, TRIM(p_message))
  RETURNING jsonb_build_object('id', id, 'status', status, 'createdAt', created_at);
$function$;

-- Lista paginada con filtros opcionales (NULL = sin filtro). Fechas inclusivas, hora de la sesión.
CREATE OR REPLACE FUNCTION app.lead_get_all(
  p_status varchar, p_service varchar, p_from date, p_to date, p_page integer, p_page_size integer
)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  WITH f AS (
    SELECT id, created_at FROM app.lead
    WHERE deleted_at IS NULL
      AND (p_status IS NULL OR status = p_status)
      AND (p_service IS NULL OR service = p_service)
      AND (p_from IS NULL OR created_at >= p_from)
      AND (p_to IS NULL OR created_at < p_to + 1)
  )
  SELECT jsonb_build_object(
    'items', COALESCE((
      SELECT jsonb_agg(app.lead_build(page.id) ORDER BY page.created_at DESC, page.id)
      FROM (
        SELECT id, created_at FROM f ORDER BY created_at DESC, id
        LIMIT p_page_size OFFSET (p_page - 1) * p_page_size
      ) page
    ), '[]'::jsonb),
    'total', (SELECT COUNT(*) FROM f),
    'page', p_page,
    'pageSize', p_page_size
  );
$function$;

-- Cambia el estado. p_note NULL = conservar la nota.
CREATE OR REPLACE FUNCTION app.lead_update_status(p_id uuid, p_status varchar, p_note varchar)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.lead
  SET status = p_status, note = COALESCE(p_note, note), updated_at = now()
  WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Solicitud no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('lead id=%s', p_id);
  END IF;
  RETURN app.lead_build(p_id);
END;
$function$;

-- Eliminación a solicitud de la persona: borra los datos personales sin vuelta atrás
-- y marca la fila como eliminada (excepción documentada al soft delete).
CREATE OR REPLACE FUNCTION app.lead_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.lead
  SET name = '', phone = '', message = '', note = '', deleted_at = now()
  WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Solicitud no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('lead id=%s', p_id);
  END IF;
  RETURN jsonb_build_object('id', p_id);
END;
$function$;

-- Toma las notificaciones vencidas y las reserva 5 minutos, para que no se envíen dos veces.
CREATE OR REPLACE FUNCTION app.lead_claim_pending(p_limit integer)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  WITH due AS (
    SELECT id FROM app.lead
    WHERE deleted_at IS NULL AND notify_status = 'pending' AND next_attempt_at <= now()
    ORDER BY created_at
    LIMIT p_limit
    FOR UPDATE SKIP LOCKED
  ), claimed AS (
    UPDATE app.lead l SET next_attempt_at = now() + interval '5 minutes'
    FROM due WHERE l.id = due.id
    RETURNING l.id, l.name, l.phone, l.service, l.message, l.created_at
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', id, 'name', name, 'phone', phone, 'service', service, 'message', message, 'createdAt', created_at
  ) ORDER BY created_at), '[]'::jsonb)
  FROM claimed;
$function$;

CREATE OR REPLACE FUNCTION app.lead_notify_success(p_id uuid)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  UPDATE app.lead SET notify_status = 'sent', notify_attempts = notify_attempts + 1, notified_at = now()
  WHERE id = p_id;
  SELECT jsonb_build_object('id', p_id);
$function$;

-- Reintento con espera creciente: 2, 4, 8... minutos, con tope de 6 horas.
CREATE OR REPLACE FUNCTION app.lead_notify_failure(p_id uuid)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  UPDATE app.lead
  SET notify_attempts = notify_attempts + 1,
      next_attempt_at = now() + LEAST(interval '1 minute' * power(2, LEAST(notify_attempts + 1, 10)), interval '6 hours')
  WHERE id = p_id;
  SELECT jsonb_build_object('id', p_id);
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.lead_notify_failure, app.lead_notify_success, app.lead_claim_pending, app.lead_delete_by_id,
  app.lead_update_status, app.lead_get_all, app.lead_insert, app.lead_build;
DROP TABLE IF EXISTS app.lead;
