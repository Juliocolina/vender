import { createBrowserClient } from './client'

export interface CampanaDB {
  id: string
  store_id: string
  tipo: 'tarjeta' | 'historia' | 'banner'
  titulo: string
  descripcion: string | null
  image_url: string | null
  destino_url: string | null
  tipo_destino: 'whatsapp' | 'web' | 'instagram' | 'facebook' | 'tiktok'
  duracion: number
  presupuesto: number
  estado: 'activa' | 'pausada' | 'completada'
  impresiones: number
  clics: number
  fecha_inicio: string
  fecha_fin: string | null
  created_at: string
}

// Subir imagen de campaña a Storage
export async function subirImagenCampana(file: File, storeId: string): Promise<string | null> {
  const supabase = createBrowserClient()
  
  const fileExt = file.name.split('.').pop()
  const fileName = `${storeId}/campanas/${Date.now()}.${fileExt}`
  
  const { error: uploadError } = await supabase.storage
    .from('stores')
    .upload(fileName, file, { upsert: true })
  
  if (uploadError) {
    console.error('Error subiendo imagen de campaña:', uploadError)
    return null
  }
  
  const { data } = supabase.storage.from('stores').getPublicUrl(fileName)
  
  return data.publicUrl
}

// Crear campaña
export async function crearCampana(
  storeId: string,
  campana: {
    tipo: 'tarjeta' | 'historia' | 'banner'
    titulo: string
    descripcion?: string
    image_url?: string
    destino_url?: string
    tipo_destino: 'whatsapp' | 'web' | 'instagram' | 'facebook' | 'tiktok'
    duracion: number
    presupuesto: number
  }
): Promise<CampanaDB | null> {
  const supabase = createBrowserClient()
  
  const fechaFin = new Date()
  fechaFin.setDate(fechaFin.getDate() + campana.duracion)
  
  const { data, error } = await supabase
    .from('campanas')
    .insert([{
      store_id: storeId,
      tipo: campana.tipo,
      titulo: campana.titulo,
      descripcion: campana.descripcion || null,
      image_url: campana.image_url || null,
      destino_url: campana.destino_url || null,
      tipo_destino: campana.tipo_destino,
      duracion: campana.duracion,
      presupuesto: campana.presupuesto,
      estado: 'activa',
      impresiones: 0,
      clics: 0,
      fecha_inicio: new Date().toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0]
    }])
    .select()
    .single()
  
  if (error) {
    console.error('Error creando campaña:', error)
    return null
  }
  
  return data
}

// Obtener campañas de una tienda
export async function obtenerCampanas(storeId: string): Promise<CampanaDB[]> {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('campanas')
    .select('*')
    .eq('store_id', storeId)
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error obteniendo campañas:', error)
    return []
  }
  
  return data || []
}

// Actualizar estado de campaña
export async function actualizarEstadoCampana(
  campanaId: string,
  estado: 'activa' | 'pausada' | 'completada'
): Promise<boolean> {
  const supabase = createBrowserClient()
  
  const { error } = await supabase
    .from('campanas')
    .update({ estado })
    .eq('id', campanaId)
  
  if (error) {
    console.error('Error actualizando estado de campaña:', error)
    return false
  }
  
  return true
}

// Eliminar campaña
export async function eliminarCampanaDB(campanaId: string): Promise<boolean> {
  const supabase = createBrowserClient()
  
  const { error } = await supabase
    .from('campanas')
    .delete()
    .eq('id', campanaId)
  
  if (error) {
    console.error('Error eliminando campaña:', error)
    return false
  }
  
  return true
}

// Incrementar clics
export async function incrementarClics(campanaId: string): Promise<void> {
  const supabase = createBrowserClient()
  
  await supabase.rpc('incrementar_clics_campana', { campana_id: campanaId })
}

// Incrementar impresiones
export async function incrementarImpresiones(campanaId: string): Promise<void> {
  const supabase = createBrowserClient()
  
  await supabase.rpc('incrementar_impresiones_campana', { campana_id: campanaId })
}

// Obtener banners activos para la red (inventario global del footer)
export async function obtenerCampanasBannerActivas(): Promise<CampanaDB[]> {
  const supabase = createBrowserClient()
  const hoy = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('campanas')
    .select('*')
    .eq('tipo', 'banner')
    .eq('estado', 'activa')
    .or(`fecha_fin.is.null,fecha_fin.gte.${hoy}`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error obteniendo banners activos de red:', error)
    return []
  }

  return data || []
}
