-- Limpieza de tablas y campos no utilizados
-- Elimina tabla ads duplicada (se usa campanas)
-- La columna website se mantiene pero no se muestra en UI (para futuro plan Pro)

-- Eliminar tabla ads si existe (duplicada de campanas)
DROP TABLE IF EXISTS public.ads CASCADE;

-- Nota: La columna website en stores se mantiene para futura funcionalidad
-- de dominios personalizados en planes Pro, pero no se muestra en el UI actual
