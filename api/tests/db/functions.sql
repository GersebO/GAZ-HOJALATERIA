-- Pruebas de las funciones de la base. Las ejecuta tests/db/run.sh sobre una base desechable.
DO $$
DECLARE v jsonb; v_id uuid; v_project uuid;
BEGIN
  -- Solicitud: queda guardada y pendiente de notificar
  v := app.lead_insert(' Ana ', '+56912345678', 'general', 'hola');
  v_id := (v->>'id')::uuid;
  ASSERT v->>'status' = 'nuevo', 'estado inicial';
  ASSERT (SELECT name = 'Ana' AND notify_status = 'pending' FROM app.lead WHERE id = v_id), 'guardada';

  -- Se reserva una sola vez; un fallo la reprograma sin perderla
  ASSERT jsonb_array_length(app.lead_claim_pending(1)) = 1, 'reserva';
  ASSERT jsonb_array_length(app.lead_claim_pending(1)) = 0, 'no se reserva dos veces';
  PERFORM app.lead_notify_failure(v_id);
  ASSERT (SELECT notify_attempts = 1 AND notify_status = 'pending' AND next_attempt_at > now() FROM app.lead WHERE id = v_id), 'reintento';
  PERFORM app.lead_notify_success(v_id);
  ASSERT (SELECT notify_status = 'sent' AND notified_at IS NOT NULL FROM app.lead WHERE id = v_id), 'enviada';

  v := app.lead_update_status(v_id, 'contactado', 'llamar');
  v := app.lead_update_status(v_id, 'ganado', NULL);
  ASSERT v->>'note' = 'llamar', 'conserva la nota';
  ASSERT (app.lead_get_all('ganado', NULL, current_date, current_date, 1, 20)->>'total')::int = 1, 'filtros';

  -- Eliminar borra los datos personales
  PERFORM app.lead_delete_by_id(v_id);
  ASSERT (SELECT name = '' AND phone = '' AND message = '' AND note = '' AND deleted_at IS NOT NULL FROM app.lead WHERE id = v_id), 'anonimizada';
  BEGIN
    PERFORM app.lead_delete_by_id(v_id);
    ASSERT false, 'debía fallar';
  EXCEPTION WHEN SQLSTATE 'AP404' THEN NULL;
  END;

  -- Trabajo quitado: al recrearlo no vuelven sus fotos
  v := app.project_upsert(NULL, 'prueba', 'ductos-canaletas', 'Prueba', '', '', true, 9);
  v_project := (v->>'id')::uuid;
  PERFORM app.project_image_insert(v_project, '/uploads/vieja.webp', '');
  PERFORM app.project_delete_by_id(v_project);
  v := app.project_upsert(NULL, 'prueba', 'ductos-canaletas', 'Prueba', '', '', true, 9);
  ASSERT jsonb_array_length(v->'images') = 0, 'sin fotos antiguas';
  ASSERT jsonb_array_length(app.project_get_all()) = 5, 'galería';

  PERFORM app.event_register('form_submit', 'form', NULL);
  ASSERT (app.event_get_summary(current_date, current_date)->>'formSubmits')::int = 1, 'medición';
END $$;
