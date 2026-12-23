-- RLS Policy para permitir lectura de banners activos a toda la red
-- Esto permite que cualquier usuario autenticado vea los banners activos en el StickyBannerFooter
-- mientras mantiene INSERT/UPDATE/DELETE restringidos a la tienda del usuario

-- Habilitar RLS (si no está habilitado)
ALTER TABLE public.campanas ENABLE ROW LEVEL SECURITY;

-- Eliminar política si existe
DROP POLICY IF EXISTS "campanas_banner_activas_lectura_red" ON public.campanas;

-- Crear política para lectura de banners activos
CREATE POLICY "campanas_banner_activas_lectura_red"
ON public.campanas
FOR SELECT
TO authenticated
USING (
  tipo = 'banner'
  AND estado = 'activa'
  AND (fecha_fin IS NULL OR fecha_fin >= CURRENT_DATE)
);

-- Nota: PostgreSQL combina las políticas RLS con OR
-- El dueño sigue viendo sus propias campañas (pausadas/completadas) en Mis Campañas
-- Y todos pueden ver los banners activos de la red
