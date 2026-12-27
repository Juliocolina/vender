-- Agregar campo slug a la tabla stores para enlaces públicos
-- Este campo permite tener URLs amigables como: vender.app/mi-tienda

-- Agregar columna slug si no existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'stores' AND column_name = 'slug'
  ) THEN
    ALTER TABLE public.stores ADD COLUMN slug VARCHAR(100) UNIQUE;
  END IF;
END $$;

-- Crear índice para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_stores_slug ON public.stores(slug);

-- Función para generar slug automáticamente
CREATE OR REPLACE FUNCTION generate_slug(name TEXT)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  -- Convertir a minúsculas, quitar acentos y caracteres especiales
  base_slug := lower(name);
  base_slug := regexp_replace(base_slug, '[áàãâä]', 'a', 'g');
  base_slug := regexp_replace(base_slug, '[éèêë]', 'e', 'g');
  base_slug := regexp_replace(base_slug, '[íìîï]', 'i', 'g');
  base_slug := regexp_replace(base_slug, '[óòõôö]', 'o', 'g');
  base_slug := regexp_replace(base_slug, '[úùûü]', 'u', 'g');
  base_slug := regexp_replace(base_slug, '[ñ]', 'n', 'g');
  base_slug := regexp_replace(base_slug, '[^a-z0-9\s-]', '', 'g');
  base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
  base_slug := regexp_replace(base_slug, '-+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  
  -- Limitar a 60 caracteres
  base_slug := substring(base_slug from 1 for 60);
  
  -- Verificar si existe
  final_slug := base_slug;
  
  WHILE EXISTS (SELECT 1 FROM stores WHERE slug = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter::TEXT;
  END LOOP;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Trigger para generar slug automáticamente al crear tienda
CREATE OR REPLACE FUNCTION auto_generate_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL AND NEW.name IS NOT NULL THEN
    NEW.slug := generate_slug(NEW.name);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Eliminar trigger si existe y crear nuevo
DROP TRIGGER IF EXISTS trigger_auto_slug ON public.stores;
CREATE TRIGGER trigger_auto_slug
  BEFORE INSERT ON public.stores
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_slug();

-- Rutas reservadas que no pueden ser slugs
-- Estas no pueden usarse como slug: dashboard, onboarding, login, api, auth
CREATE TABLE IF NOT EXISTS reserved_slugs (
  slug VARCHAR(100) PRIMARY KEY
);

INSERT INTO reserved_slugs (slug) VALUES
  ('dashboard'),
  ('onboarding'),
  ('login'),
  ('api'),
  ('auth'),
  ('admin'),
  ('settings'),
  ('productos'),
  ('tienda'),
  ('store')
ON CONFLICT (slug) DO NOTHING;
