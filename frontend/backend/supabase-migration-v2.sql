-- UNIVERSE EPIS v2 - Tablas nuevas para step-by-step, observaciones, config, documentos
-- Ejecutar DESPUÉS de supabase-migration.sql

-- EXTENDER PROFILES
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS telefono TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS direccion TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS fecha_nacimiento DATE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS foto_url TEXT DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS observacion_general TEXT DEFAULT '';

-- PASOS DE CADA FASE (step-by-step tracking por cada paso individual)
CREATE TABLE IF NOT EXISTS public.pasos_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  fase INTEGER NOT NULL CHECK (fase BETWEEN 1 AND 4),
  paso INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','in-progress','completed','observed')),
  titulo TEXT NOT NULL,
  area_responsable TEXT DEFAULT '',
  fecha_completado TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, fase, paso)
);

-- OBSERVACIONES (admin registra observaciones a estudiantes)
CREATE TABLE IF NOT EXISTS public.observaciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  fase INTEGER CHECK (fase BETWEEN 1 AND 4),
  paso INTEGER,
  texto TEXT NOT NULL,
  resuelta BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resuelta_at TIMESTAMPTZ
);

-- CONFIGURACIÓN DE LA APP (backup email, etc)
CREATE TABLE IF NOT EXISTS public.config_app (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clave TEXT UNIQUE NOT NULL,
  valor TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INSERTAR CONFIG POR DEFECTO
INSERT INTO public.config_app (clave, valor) VALUES ('backup_email', '') ON CONFLICT (clave) DO NOTHING;
INSERT INTO public.config_app (clave, valor) VALUES ('ultimo_backup', '') ON CONFLICT (clave) DO NOTHING;

-- DOCUMENTOS UPT PARA BÚSQUEDA IA
CREATE TABLE IF NOT EXISTS public.documentos_upt (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  contenido TEXT NOT NULL,
  categoria TEXT DEFAULT 'general',
  url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INSERTAR DOCUMENTOS DE EJEMPLO
INSERT INTO public.documentos_upt (titulo, contenido, categoria, url) VALUES
('Resolución N° 313-2024-UPT-CU', 'Reglamento para Optar Grados Académicos y Títulos Profesionales. Establece el procedimiento para la obtención de grados y títulos en la Universidad Privada de Tacna.', 'normativa', 'https://www.upt.pe/transparencia/resoluciones'),
('Guía de Trámite de Tesis', 'Procedimiento para el trámite de tesis desde la Fase I hasta la Sustentación. Incluye plazos, documentos requeridos y responsables.', 'guia', NULL),
('Reglamento de Prácticas Preprofesionales', 'Normas para la realización de prácticas preprofesionales en la EPIS. Horas requeridas: 360 horas.', 'normativa', NULL)
ON CONFLICT DO NOTHING;

-- RLS PARA NUEVAS TABLAS
ALTER TABLE public.pasos_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.config_app ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documentos_upt ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS (service_role bypass, pero por si acaso)
DROP POLICY IF EXISTS "admin_all_pasos" ON public.pasos_progress;
CREATE POLICY "admin_all_pasos" ON public.pasos_progress FOR ALL USING (true);
DROP POLICY IF EXISTS "estudiante_view_pasos" ON public.pasos_progress;
CREATE POLICY "estudiante_view_pasos" ON public.pasos_progress FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_all_obs" ON public.observaciones;
CREATE POLICY "admin_all_obs" ON public.observaciones FOR ALL USING (true);
DROP POLICY IF EXISTS "estudiante_view_obs" ON public.observaciones;
CREATE POLICY "estudiante_view_obs" ON public.observaciones FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_config" ON public.config_app;
CREATE POLICY "admin_config" ON public.config_app FOR ALL USING (true);

DROP POLICY IF EXISTS "todos_documentos" ON public.documentos_upt;
CREATE POLICY "todos_documentos" ON public.documentos_upt FOR SELECT USING (true);
