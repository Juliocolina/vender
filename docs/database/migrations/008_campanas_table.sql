-- Tabla de campañas publicitarias
-- Ejecutar en Supabase SQL Editor

CREATE TABLE IF NOT EXISTS campanas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('tarjeta', 'historia', 'banner')),
  titulo TEXT NOT NULL,
  descripcion TEXT,
  image_url TEXT,
  destino_url TEXT,
  tipo_destino TEXT NOT NULL CHECK (tipo_destino IN ('whatsapp', 'web', 'instagram', 'facebook', 'tiktok')),
  duracion INTEGER NOT NULL DEFAULT 4,
  presupuesto DECIMAL(10, 2) NOT NULL DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa', 'pausada', 'completada')),
  impresiones INTEGER NOT NULL DEFAULT 0,
  clics INTEGER NOT NULL DEFAULT 0,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_campanas_store_id ON campanas(store_id);
CREATE INDEX IF NOT EXISTS idx_campanas_estado ON campanas(estado);
CREATE INDEX IF NOT EXISTS idx_campanas_tipo ON campanas(tipo);

-- Habilitar RLS
ALTER TABLE campanas ENABLE ROW LEVEL SECURITY;

-- Política: Solo el dueño de la tienda puede ver sus campañas
CREATE POLICY "Ver campañas de mi tienda"
  ON campanas FOR SELECT
  USING (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );

-- Política: Solo el dueño puede crear campañas
CREATE POLICY "Crear campañas de mi tienda"
  ON campanas FOR INSERT
  WITH CHECK (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );

-- Política: Solo el dueño puede actualizar campañas
CREATE POLICY "Actualizar campañas de mi tienda"
  ON campanas FOR UPDATE
  USING (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );

-- Política: Solo el dueño puede eliminar campañas
CREATE POLICY "Eliminar campañas de mi tienda"
  ON campanas FOR DELETE
  USING (
    store_id IN (
      SELECT tienda_id FROM perfiles WHERE id = auth.uid()
    )
  );

-- Funciones RPC para incrementar contadores
CREATE OR REPLACE FUNCTION incrementar_clics_campana(campana_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE campanas SET clics = clics + 1 WHERE id = campana_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION incrementar_impresiones_campana(campana_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE campanas SET impresiones = impresiones + 1 WHERE id = campana_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
