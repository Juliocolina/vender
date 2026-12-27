import { createBrowserClient } from './client';

// Verificar si un slug está disponible
export async function verificarSlugDisponible(slug: string): Promise<boolean> {
  const supabase = createBrowserClient();
  
  // Rutas reservadas
  const reservedSlugs = [
    'dashboard', 'onboarding', 'login', 'api', 'auth', 'admin',
    'settings', 'productos', 'tienda', 'store', 'campanas'
  ];
  
  if (reservedSlugs.includes(slug)) {
    return false;
  }
  
  const { data, error } = await supabase
    .from('stores')
    .select('slug')
    .eq('slug', slug)
    .single();
  
  // Si no hay data, el slug está disponible
  return !data;
}

// Obtener tienda por slug
export async function obtenerTiendaPorSlug(slug: string) {
  const supabase = createBrowserClient();
  
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('slug', slug)
    .single();
  
  if (error) {
    console.error('Error obteniendo tienda por slug:', error);
    return null;
  }
  
  return data;
}
