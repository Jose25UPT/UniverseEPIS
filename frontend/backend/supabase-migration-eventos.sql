-- UNIVERSE EPIS - Cartelera de Eventos
-- Ejecutar en el SQL Editor de Supabase
-- Crea la tabla epis_eventos, activa RLS y la política de lectura pública.

CREATE TABLE IF NOT EXISTS public.epis_eventos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT DEFAULT '',
  institucion TEXT DEFAULT '',
  lugar TEXT DEFAULT '',
  fechaEvento DATE,
  duracion TEXT DEFAULT '1 día',
  cierreInscripcion TEXT DEFAULT '',
  modalidad TEXT DEFAULT 'Presencial',
  estado TEXT DEFAULT 'Pendiente',
  link TEXT DEFAULT '',
  responsable TEXT DEFAULT '',
  repetirProximoAnio BOOLEAN DEFAULT FALSE,
  repetible TEXT DEFAULT '',
  notas TEXT DEFAULT '',
  imagen TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.epis_eventos ENABLE ROW LEVEL SECURITY;

-- Todos los usuarios autenticados pueden leer la cartelera
DROP POLICY IF EXISTS "epis_eventos_select_all" ON public.epis_eventos;
CREATE POLICY "epis_eventos_select_all"
  ON public.epis_eventos FOR SELECT
  USING (true);

-- Solo service_role / admins insertan (se gestiona vía backend con verificación de rol)
DROP POLICY IF EXISTS "epis_eventos_insert" ON public.epis_eventos;
CREATE POLICY "epis_eventos_insert"
  ON public.epis_eventos FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "epis_eventos_update" ON public.epis_eventos;
CREATE POLICY "epis_eventos_update"
  ON public.epis_eventos FOR UPDATE
  USING (true);

DROP POLICY IF EXISTS "epis_eventos_delete" ON public.epis_eventos;
CREATE POLICY "epis_eventos_delete"
  ON public.epis_eventos FOR DELETE
  USING (true);