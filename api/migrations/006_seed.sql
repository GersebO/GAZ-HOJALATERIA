-- migrate:up

-- migrations/006_seed.sql — Trabajos del prototipo (sin fotos: se suben desde el panel)

INSERT INTO app.project (slug, service, title, material, description, sort_order) VALUES
  ('canaletas', 'ductos-canaletas', 'Canaletas a medida', 'Por confirmar', 'Recolección de aguas lluvias fabricada según las medidas del techo.', 1),
  ('campana-quincho', 'campanas-parrillas', 'Campana para quincho', 'Por confirmar', 'Campana de extracción de humo diseñada para el espacio de la parrilla.', 2),
  ('coronacion', 'forros-coronaciones', 'Coronación de muro', 'Por confirmar', 'Protección del borde superior del muro para evitar filtraciones.', 3),
  ('gabinete', 'gabinetes-lucarnas', 'Gabinete metálico', 'Por confirmar', 'Gabinete protector fabricado a la medida requerida.', 4);

-- migrate:down

DELETE FROM app.project WHERE slug IN ('canaletas', 'campana-quincho', 'coronacion', 'gabinete');
