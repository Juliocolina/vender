-- Validación en BD: Máximo 5 historias activas por tienda
-- Ejecutar en Supabase SQL Editor

-- Función para validar límite de historias
CREATE OR REPLACE FUNCTION validate_story_limit()
RETURNS TRIGGER AS $$
DECLARE
  active_stories_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO active_stories_count
  FROM stories
  WHERE store_id = NEW.store_id
    AND expires_at > NOW()
    AND id != NEW.id; -- Excluir la historia actual en updates
  
  IF active_stories_count >= 5 THEN
    RAISE EXCEPTION 'Límite de 5 historias activas por tienda alcanzado';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger antes de insert
DROP TRIGGER IF EXISTS trigger_validate_story_limit ON stories;
CREATE TRIGGER trigger_validate_story_limit
  BEFORE INSERT ON stories
  FOR EACH ROW
  EXECUTE FUNCTION validate_story_limit();

-- Políticas RLS adicionales para stories
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;

-- Los usuarios solo pueden ver historias activas (no expiradas)
CREATE POLICY "Historias visibles para todos si están activas"
  ON stories FOR SELECT
  USING (expires_at > NOW());

-- Los usuarios solo pueden crear historias de su propia tienda
CREATE POLICY "Crear historias de mi tienda"
  ON stories FOR INSERT
  WITH CHECK (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );

-- Los usuarios solo pueden eliminar historias de su propia tienda
CREATE POLICY "Eliminar historias de mi tienda"
  ON stories FOR DELETE
  USING (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );
