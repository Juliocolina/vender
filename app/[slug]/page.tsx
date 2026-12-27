import { createServerClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

// Rutas reservadas que no son tiendas
const RESERVED_SLUGS = [
  'dashboard', 'onboarding', 'login', 'api', 'auth', 'admin', 
  'settings', 'productos', 'tienda', 'store', 'campanas'
];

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

  // Obtener categorías
  const { data: categorias } = await supabase
    .from('categorias')
    .select('*')
    .eq('store_id', store.id)
    .order('name');

  // Obtener productos
  const { data: productos } = await supabase
    .from('productos')
    .select('*')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })
    .limit(20);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-vender-blue to-[#0f2847] text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-4">
            {store.logo_url ? (
              <img 
                src={store.logo_url} 
                alt={store.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                🏪
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{store.name}</h1>
              {store.description && (
                <p className="text-white/80 text-sm mt-1">{store.description}</p>
              )}
            </div>
          </div>
          
          {/* Botones de contacto */}
          <div className="flex gap-3 mt-6">
            {store.whatsapp && (
              <a
                href={store.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                <span>📱</span>
                <span>WhatsApp</span>
              </a>
            )}
            {store.instagram && (
              <a
                href={store.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                <span>📸</span>
                <span>Instagram</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Categorías */}
        {categorias && categorias.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Categorías</h2>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
              {categorias.map((cat: any) => (
                <button
                  key={cat.id}
                  className="flex-shrink-0 flex items-center gap-2 bg-white border-2 border-gray-200 hover:border-vender-gold rounded-xl px-4 py-2 transition-colors"
                >
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="w-6 h-6 rounded object-cover" />
                  ) : (
                    <span>🏷️</span>
                  )}
                  <span className="font-medium text-gray-700">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Productos */}
        {productos && productos.length > 0 ? (
          <section>
            <h2 className="text-lg font-bold text-gray-800 mb-4">Productos</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {productos.map((producto: any) => (
                <div
                  key={producto.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-square bg-gray-100">
                    {producto.image_url ? (
                      <img
                        src={producto.image_url}
                        alt={producto.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl opacity-40">
                        📦
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-bold text-gray-800 truncate">{producto.name}</p>
                    <p className="text-vender-blue font-bold text-lg mt-1">
                      ${producto.price.toFixed(2)}
                    </p>
                    <button
                      className="w-full mt-2 bg-vender-gold hover:bg-[#b8962e] text-vender-blue font-bold py-2 rounded-lg transition-colors text-sm"
                      onClick={() => {
                        if (store.whatsapp) {
                          const mensaje = encodeURIComponent(`Hola! Me interesa el producto: ${producto.name} ($${producto.price})`);
                          window.open(`${store.whatsapp}?text=${mensaje}`, '_blank');
                        }
                      }}
                    >
                      Consultar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <div className="text-center py-16">
            <span className="text-6xl mb-4 block opacity-40">📦</span>
            <p className="text-gray-500">Esta tienda aún no tiene productos</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            Tienda creada con <span className="font-bold text-vender-gold">VENDER</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
