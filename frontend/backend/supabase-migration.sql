-- ============================================================
-- UNIVERSE EPIS - Esquema de Base de Datos para Supabase
-- Basado en Resolución N° 313-2024-UPT-CU
-- ============================================================

-- 1. TABLA DE PERFILES (extiende auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  dni TEXT UNIQUE NOT NULL,
  codigo TEXT UNIQUE NOT NULL,
  nombres TEXT NOT NULL,
  apellidos TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('ESTUDIANTE', 'EGRESADO', 'BACHILLER', 'DOCENTE')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABLA DE FASES DE TESIS
CREATE TABLE IF NOT EXISTS public.fases_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  fase INTEGER NOT NULL CHECK (fase BETWEEN 1 AND 4),
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'available', 'in-progress', 'completed')),
  progress INTEGER DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, fase)
);

-- 3. TABLA DE PRÁCTICAS
CREATE TABLE IF NOT EXISTS public.practicas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  empresa TEXT,
  horas INTEGER DEFAULT 0,
  tipo TEXT CHECK (tipo IN ('PREPROFESIONAL', 'PROFESIONAL')),
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en-proceso', 'completado', 'aprobado')),
  periodo TEXT,
  fecha_inicio DATE,
  fecha_fin DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABLA DE NOTIFICACIONES
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABLA DE EVENTOS / CRONOGRAMA
CREATE TABLE IF NOT EXISTS public.eventos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  type TEXT CHECK (type IN ('deadline', 'meeting', 'phase', 'exam', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABLA DE BOLSA DE TRABAJO
CREATE TABLE IF NOT EXISTS public.bolsa_trabajo (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  creador_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  titulo TEXT NOT NULL,
  empresa TEXT NOT NULL,
  descripcion TEXT,
  requisitos TEXT,
  tipo TEXT CHECK (tipo IN ('PRACTICAS', 'PREPROFESIONALES', 'PROFESIONALES', 'TIEMPO_COMPLETO')),
  modalidad TEXT CHECK (modalidad IN ('presencial', 'remoto', 'hibrido')),
  ubicacion TEXT,
  contacto TEXT,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABLA DE OFERTAS DE ASESORÍA (docentes ofreciéndose para asesorar tesis)
CREATE TABLE IF NOT EXISTS public.ofertas_asesoria (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  docente_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  estudiante_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tesis_titulo TEXT NOT NULL,
  estado TEXT DEFAULT 'disponible' CHECK (estado IN ('disponible', 'asignado', 'completado')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABLA DE MENSAJES
CREATE TABLE IF NOT EXISTS public.mensajes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-crear registro de fases cuando un usuario se registra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insertar las 4 fases para el nuevo usuario
  INSERT INTO public.fases_progress (user_id, fase, status, progress)
  VALUES
    (NEW.id, 1, 'available', 0),
    (NEW.id, 2, 'locked', 0),
    (NEW.id, 3, 'locked', 0),
    (NEW.id, 4, 'locked', 0);

  -- Notificación de bienvenida
  INSERT INTO public.notifications (user_id, text, type)
  VALUES (NEW.id, 'Bienvenido a UNIVERSE EPIS. Tu cuenta ha sido creada exitosamente.', 'success');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-actualizar updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_fases ON public.fases_progress;
CREATE TRIGGER set_updated_at_fases
  BEFORE UPDATE ON public.fases_progress
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- RLS (ROW LEVEL SECURITY) - SEGURIDAD
-- ============================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fases_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bolsa_trabajo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ofertas_asesoria ENABLE ROW LEVEL SECURITY;

-- Perfiles: cada usuario ve su propio perfil
DROP POLICY IF EXISTS "users_view_own_profile" ON public.profiles;
CREATE POLICY "users_view_own_profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
CREATE POLICY "users_update_own_profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Fases: cada usuario ve sus propias fases
DROP POLICY IF EXISTS "users_view_own_fases" ON public.fases_progress;
CREATE POLICY "users_view_own_fases"
  ON public.fases_progress FOR SELECT
  USING (auth.uid() = user_id);

-- Prácticas: cada usuario ve sus propias prácticas
DROP POLICY IF EXISTS "users_view_own_practicas" ON public.practicas;
CREATE POLICY "users_view_own_practicas"
  ON public.practicas FOR SELECT
  USING (auth.uid() = user_id);

-- Notificaciones: cada usuario ve sus notificaciones
DROP POLICY IF EXISTS "users_view_own_notifications" ON public.notifications;
CREATE POLICY "users_view_own_notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

-- Eventos: cada usuario ve sus eventos
DROP POLICY IF EXISTS "users_view_own_eventos" ON public.eventos;
CREATE POLICY "users_view_own_eventos"
  ON public.eventos FOR SELECT
  USING (auth.uid() = user_id);

-- Mensajes: cada usuario ve sus mensajes
DROP POLICY IF EXISTS "users_view_own_mensajes" ON public.mensajes;
CREATE POLICY "users_view_own_mensajes"
  ON public.mensajes FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

DROP POLICY IF EXISTS "users_insert_mensajes" ON public.mensajes;
CREATE POLICY "users_insert_mensajes"
  ON public.mensajes FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Bolsa de Trabajo: todos ven, solo creadores editan
DROP POLICY IF EXISTS "cualquiera_ver_ofertas" ON public.bolsa_trabajo;
CREATE POLICY "cualquiera_ver_ofertas"
  ON public.bolsa_trabajo FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "creador_insertar_ofertas" ON public.bolsa_trabajo;
CREATE POLICY "creador_insertar_ofertas"
  ON public.bolsa_trabajo FOR INSERT
  WITH CHECK (auth.uid() = creador_id);

-- ============================================================
-- DATOS DE EJEMPLO (opcional - descomentar para probar)
-- ============================================================
-- INSERT INTO public.profiles (id, dni, codigo, nombres, apellidos, email, tipo)
-- VALUES
--   ('00000000-0000-0000-0000-000000000001', '12345678', '2020-10001', 'Juan Carlos', 'Pérez López', 'jperez@upt.pe', 'ESTUDIANTE');
--
-- INSERT INTO public.fases_progress (user_id, fase, status, progress)
-- VALUES
--   ('00000000-0000-0000-0000-000000000001', 1, 'in-progress', 60),
--   ('00000000-0000-0000-0000-000000000001', 2, 'locked', 0),
--   ('00000000-0000-0000-0000-000000000001', 3, 'locked', 0),
--   ('00000000-0000-0000-0000-000000000001', 4, 'locked', 0);
