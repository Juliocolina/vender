-- Agregar columna image_url a categories
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT NULL;

-- Comentario descriptivo
COMMENT ON COLUMN categories.image_url IS 'URL de imagen opcional para la categoría';
