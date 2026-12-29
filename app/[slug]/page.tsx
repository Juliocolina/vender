import { createServerClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { TiendaClient } from './components/TiendaClient';
import { CampanasProvider } from '@/contexts/CampanasContext';

// Rutas reservadas que no son tiendas
const RESERVED_SLUGS = [
  'dashboard', 'onboarding', 'login', 'api', 'auth', 'admin',
  'settings', 'productos', 'tienda', 'store', 'campanas'
];

interface Banner {
  id: string;
  image_url: string;
  category_id?: string;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TiendaPublicaPage({ params }: PageProps) {
  const { slug } = await params;

  // Verificar si es una ruta reservada
  if (RESERVED_SLUGS.includes(slug)) {
    notFound();
  }

  const supabase = await createServerClient();

  // Obtener tienda por slug
  const { data: store, error } = await supabase
    .from('stores')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !store) {
    notFound();
  }

  // Fetch en paralelo para mejor rendimiento
  const [categoriesResult, productsResult, campanasResult, bannersResult] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('store_id', store.id)
      .order('name'),
    supabase
      .from('products')
      .select('*')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('campanas')
      .select('*')
      .eq('store_id', store.id)
      .eq('estado', 'activa')
      .eq('tipo', 'banner')
      .order('created_at', { ascending: false }),
    supabase
      .from('banners')
      .select('id, image_url, category_id')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false })
  ]);

  // Agregar nombres de categorías a los banners
  const categories = categoriesResult.data || [];
  const banners = (bannersResult.data || []).map(banner => ({
    ...banner,
    category_name: categories.find(cat => cat.id === banner.category_id)?.name
  }));

  return (
    <CampanasProvider>
      <TiendaClient
        store={store}
        categories={categories}
        products={productsResult.data || []}
        campanas={campanasResult.data || []}
        banners={banners}
      />
    </CampanasProvider>
  );
}
