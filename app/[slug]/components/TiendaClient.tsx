'use client';

import { useState, useEffect } from 'react';
import { CartProvider, useCart } from '../context/CartContext';
import { TopBar } from './TopBar';
import { PromotionalBanners } from './PromotionalBanners';
import { CartDrawer } from './CartDrawer';
import { StickyBannerFooter } from '@/components/campanas/StickyBannerFooter';

interface Category {
  id: string;
  name: string;
  image_url?: string;
}

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id?: string;
  created_at?: string;
}

interface Banner {
  id: string;
  image_url: string;
  category_id?: string;
  category_name?: string;
}

interface Campana {
  id: string;
  titulo: string;
  descripcion?: string;
  image_url?: string;
  destino_url: string;
  tipo_destino: 'whatsapp' | 'web' | 'instagram' | 'facebook' | 'tiktok';
}

interface Store {
  id: string;
  name: string;
  description?: string;
  logo_url?: string;
  whatsapp?: string;
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  website?: string;
  slug: string;
}

interface TiendaClientProps {
  store: Store;
  categories: Category[];
  products: Product[];
  campanas: Campana[];
  banners: Banner[];
}

function TiendaContent({ store, categories, products, banners }: Omit<TiendaClientProps, 'campanas'>) {
  const [activeTab, setActiveTab] = useState<'destacados' | 'categorias' | 'promociones' | 'perfil'>('destacados');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const { addItem } = useCart();

  // Flag temporal para ocultar banners promocionales mientras se refina la estética
  const showBanners = false;

  // Productos destacados (primeros 10)
  const destacados = products.slice(0, 10);

  // Categoría activa (si está en 'categorias' y aún no eligió, toma la primera)
  const activeCategoryId =
    activeTab === 'categorias' ? selectedCategory || categories[0]?.id || null : null;

  // Productos filtrados por categoría activa
  const productosFiltrados = activeCategoryId
    ? products.filter((p) => p.category_id === activeCategoryId)
    : [];

  // Sincronizar selección por defecto al cambiar de pestaña
  useEffect(() => {
    if (activeTab === 'destacados') {
      setSelectedProduct((prev) =>
        prev && destacados.some((d) => d.id === prev.id) ? prev : destacados[0] || null
      );
    } else {
      const catId = selectedCategory || categories[0]?.id || null;
      if (catId && !selectedCategory) {
        setSelectedCategory(catId);
      }
      const catProducts = catId ? products.filter((p) => p.category_id === catId) : [];
      setSelectedProduct((prev) =>
        prev && catProducts.some((p) => p.id === prev.id) ? prev : catProducts[0] || null
      );
    }
  }, [activeTab, selectedCategory, categories, products]);

  // Producto protagonista del Hero Card
  const heroProduct =
    activeTab === 'destacados'
      ? selectedProduct || destacados[0] || null
      : selectedProduct && selectedProduct.category_id === activeCategoryId
        ? selectedProduct
        : productosFiltrados[0] || destacados[0] || null;

  // Elementos del carrusel circular inferior
  const isCategoriesTab = activeTab === 'categorias';
  const circleItems: Array<Category | Product> = isCategoriesTab ? categories : destacados;

  const handleAddToCart = () => {
    if (!heroProduct) return;
    addItem({
      id: heroProduct.id,
      name: heroProduct.name,
      price: heroProduct.price,
      image_url: heroProduct.image_url,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleWhatsApp = () => {
    if (!store.whatsapp || !heroProduct) return;
    const mensaje = encodeURIComponent(
      `¡Hola! Me interesa el producto: ${heroProduct.name} ($${heroProduct.price.toFixed(2)})`
    );
    const whatsappUrl = store.whatsapp.startsWith('http')
      ? store.whatsapp
      : `https://wa.me/${store.whatsapp.replace(/\D/g, '')}`;
    const separator = whatsappUrl.includes('?') ? '&' : '?';
    window.open(`${whatsappUrl}${separator}text=${mensaje}`, '_blank', 'noopener,noreferrer');
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return '';
    return categories.find((c) => c.id === categoryId)?.name || '';
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Header fijo */}
      <TopBar
        storeName={store.name}
        storeLogo={store.logo_url}
        storeDescription={store.description}
        onCartClick={() => setIsCartOpen(true)}
      />

      {/* Contenido principal compactado para alcance a una mano en móvil y PC */}
      <main className="pt-20 max-w-4xl mx-auto px-3 sm:px-4 space-y-3 lg:min-h-[calc(100vh-7rem)] lg:flex lg:flex-col lg:justify-between">
        <div className="space-y-3">
          {/* Banner promocional - temporalmente oculto */}
          {showBanners && (
            <PromotionalBanners
              banners={banners}
              onCategoryClick={(catId) => {
                setSelectedCategory(catId || null);
                setActiveTab('categorias');
              }}
            />
          )}

          {/* Control segmentado: Destacados / Categorías / Promociones / Perfil */}
          <div className="flex gap-1 p-1 bg-slate-200/80 rounded-xl overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
            <button
              type="button"
              onClick={() => setActiveTab('destacados')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 rounded-lg font-semibold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'destacados'
                  ? 'bg-vender-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span>Destacados</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categorias')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 rounded-lg font-semibold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'categorias'
                  ? 'bg-vender-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span>Categorías</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('promociones')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 rounded-lg font-semibold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'promociones'
                  ? 'bg-vender-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span>Promociones</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('perfil')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 rounded-lg font-semibold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'perfil'
                  ? 'bg-vender-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Perfil</span>
            </button>
          </div>

          {/* Promociones (Banners) */}
          {activeTab === 'promociones' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-vender-blue text-white px-4 py-2">
                <p className="text-xs font-bold tracking-wide">PROMOCIONES</p>
              </div>
              <div className="divide-y divide-slate-100">
                {banners.length === 0 ? (
                  <div className="p-8 text-center">
                    <span className="text-4xl opacity-30 block mb-2">🏷️</span>
                    <p className="text-gray-500 text-sm">No hay promociones disponibles</p>
                  </div>
                ) : (
                  banners.map((banner) => (
                    <div
                      key={banner.id}
                      className="p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => {
                        if (banner.category_id) {
                          setSelectedCategory(banner.category_id);
                          setActiveTab('categorias');
                        }
                      }}
                    >
                      <div className="flex gap-4">
                        <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                          <img src={banner.image_url} alt="" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {banner.category_name && (
                            <p className="text-xs font-bold text-vender-blue mb-1">🏷️ {banner.category_name}</p>
                          )}
                          <p className="text-sm text-gray-600">Ver productos relacionados</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Perfil (Redes sociales) */}
          {activeTab === 'perfil' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-vender-blue text-white px-4 py-2">
                <p className="text-xs font-bold tracking-wide">INFORMACIÓN DE LA TIENDA</p>
              </div>
              <div className="p-4 space-y-3">
                {/* Logo y nombre */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
                    {store.logo_url ? (
                      <img src={store.logo_url} alt={store.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xl opacity-40">🏪</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{store.name}</h3>
                    {store.description && (
                      <p className="text-xs text-gray-500 line-clamp-2">{store.description}</p>
                    )}
                  </div>
                </div>

                {/* Redes sociales */}
                <div className="space-y-2">
                  {store.whatsapp && (
                    <a href={store.whatsapp.startsWith('http') ? store.whatsapp : `https://wa.me/${store.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ backgroundColor: '#25D366' }}>📱</div>
                      <span className="text-sm font-medium text-gray-700">WhatsApp</span>
                    </a>
                  )}
                  {store.instagram && (
                    <a href={store.instagram.startsWith('http') ? store.instagram : `https://instagram.com/${store.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ backgroundColor: '#E1306C' }}>📸</div>
                      <span className="text-sm font-medium text-gray-700">Instagram</span>
                    </a>
                  )}
                  {store.tiktok && (
                    <a href={store.tiktok.startsWith('http') ? store.tiktok : `https://tiktok.com/@${store.tiktok.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ backgroundColor: '#000000' }}>🎵</div>
                      <span className="text-sm font-medium text-gray-700">TikTok</span>
                    </a>
                  )}
                  {store.facebook && (
                    <a href={store.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ backgroundColor: '#1877F2' }}>👤</div>
                      <span className="text-sm font-medium text-gray-700">Facebook</span>
                    </a>
                  )}
                  {store.website && (
                    <a href={store.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ backgroundColor: '#6366f1' }}>🌐</div>
                      <span className="text-sm font-medium text-gray-700">Sitio Web</span>
                    </a>
                  )}
                  {!store.whatsapp && !store.instagram && !store.tiktok && !store.facebook && !store.website && (
                    <p className="text-sm text-gray-500 text-center py-4">No hay redes sociales configuradas</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Hero Card único (visible solo en destacados y categorías) */}
          {(activeTab === 'destacados' || activeTab === 'categorias') && heroProduct && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-vender-blue text-white px-4 py-1.5 flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold tracking-wide truncate">
                  {isCategoriesTab ? 'CATEGORÍA' : 'DESTACADO'}
                  {heroProduct.category_id && ` • ${getCategoryName(heroProduct.category_id).toUpperCase()}`}
                </p>
                {isCategoriesTab && activeCategoryId && (
                  <span className="text-[11px] text-vender-gold font-semibold shrink-0">
                    {productosFiltrados.length} prod.
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 items-center">
                {/* Imagen normalizada sin IA de pago */}
                <div className="md:col-span-6 h-44 sm:h-52 lg:h-60 bg-slate-50 p-3 flex items-center justify-center">
                  {heroProduct.image_url ? (
                    <img
                      src={heroProduct.image_url}
                      alt={heroProduct.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-5xl opacity-30">📦</span>
                  )}
                </div>

                {/* Ficha y acciones */}
                <div className="md:col-span-6 p-3.5 sm:p-5 space-y-2.5">
                  <div>
                    <h2 className="font-bold text-lg sm:text-xl text-slate-900 leading-snug line-clamp-1">
                      {heroProduct.name}
                    </h2>
                    <p className="text-xl sm:text-2xl font-extrabold text-vender-blue mt-0.5">
                      ${heroProduct.price.toFixed(2)}
                    </p>
                  </div>

                  {heroProduct.description && (
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                      {heroProduct.description}
                    </p>
                  )}

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex-1 bg-vender-gold text-vender-blue font-bold py-2.5 px-4 rounded-xl hover:bg-vender-gold/90 transition-colors text-sm"
                    >
                      {addedFeedback ? '✓ Añadido' : 'Añadir al Carrito'}
                    </button>
                    {store.whatsapp && (
                      <button
                        type="button"
                        onClick={handleWhatsApp}
                        className="w-11 h-11 bg-green-500 hover:bg-green-600 text-white rounded-xl flex items-center justify-center transition-colors shrink-0"
                        aria-label="Consultar por WhatsApp"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Carrusel horizontal de burbujas circulares (visible solo en destacados y categorías) */}
        {(activeTab === 'destacados' || activeTab === 'categorias') && (
          <section className="pt-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs sm:text-sm font-bold text-slate-700">
              {isCategoriesTab
                ? `Categorías${activeCategoryId ? ` • ${getCategoryName(activeCategoryId)}` : ''}`
                : 'Top 10 Destacados'}
            </h3>
            <span className="text-[11px] text-slate-400">Desliza →</span>
          </div>

          <div
            className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {circleItems.map((item) => {
              const isSelected = isCategoriesTab
                ? activeCategoryId === item.id
                : heroProduct?.id === item.id;

              const itemPrice = 'price' in item ? item.price : undefined;
              const categoryCount = isCategoriesTab
                ? products.filter((p) => p.category_id === item.id).length
                : undefined;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isCategoriesTab) {
                      const catId = item.id;
                      setSelectedCategory(catId);
                      const firstProduct = products.find((p) => p.category_id === catId) || null;
                      setSelectedProduct(firstProduct);
                    } else {
                      setSelectedProduct(item as Product);
                    }
                  }}
                  className={`shrink-0 w-18 sm:w-22 flex flex-col items-center gap-1.5 snap-start transition-opacity ${
                    isSelected ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white p-1.5 flex items-center justify-center overflow-hidden border-2 transition-all ${
                      isSelected
                        ? 'border-vender-gold ring-2 ring-vender-gold/35 scale-[1.03]'
                        : 'border-slate-200'
                    }`}
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-contain rounded-full"
                      />
                    ) : (
                      <span className="text-xl opacity-50">{isCategoriesTab ? '🗂️' : '📦'}</span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-slate-700 text-center line-clamp-1 w-full">
                    {item.name}
                  </p>
                  {typeof itemPrice === 'number' ? (
                    <p className="text-[11px] font-bold text-vender-blue">${itemPrice.toFixed(2)}</p>
                  ) : (
                    <p className="text-[10px] text-slate-500">{categoryCount} prod.</p>
                  )}
                </button>
              );
            })}
          </div>
          </section>
        )}
      </main>

      {/* Carrito */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        storeWhatsapp={store.whatsapp}
        storeName={store.name}
        storeSlug={store.slug}
      />

      {/* Footer sticky */}
      <StickyBannerFooter />
    </div>
  );
}

export function TiendaClient(props: TiendaClientProps) {
  return (
    <CartProvider>
      <TiendaContent {...props} />
    </CartProvider>
  );
}
