'use client';

import { useState } from 'react';
import { CartProvider } from '../context/CartContext';
import { TopBar } from './TopBar';
import { PromotionalBanners } from './PromotionalBanners';
import { StoreInfo } from './StoreInfo';
import { CategoryPills } from './CategoryPills';
import { ProductsGrid } from './ProductsGrid';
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

export function TiendaClient({ store, categories, products, campanas, banners }: TiendaClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50 pt-14 pb-24">
        <TopBar storeName={store.name} onCartClick={() => setIsCartOpen(true)} />

        <div className="max-w-3xl mx-auto px-4">
          {/* Banners promocionales */}
          <PromotionalBanners 
            banners={banners} 
            onCategoryClick={setSelectedCategory}
          />
        </div>

        {/* Información de la tienda */}
        <StoreInfo
          name={store.name}
          description={store.description}
          logo_url={store.logo_url}
          whatsapp={store.whatsapp}
          instagram={store.instagram}
          tiktok={store.tiktok}
          facebook={store.facebook}
          website={store.website}
        />

        <main className="max-w-3xl mx-auto px-4">
          <CategoryPills
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />

          <section className="pb-4">
            <h2 className="text-sm font-bold text-gray-800 mb-2 px-1">
              {selectedCategory ? 'Productos' : 'Destacados'}
            </h2>
            <ProductsGrid
              products={products}
              storeWhatsapp={store.whatsapp}
              selectedCategory={selectedCategory}
            />
          </section>
        </main>

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          storeWhatsapp={store.whatsapp}
          storeName={store.name}
          storeSlug={store.slug}
        />

        {/* Sticky banner footer - mismo que el dashboard */}
        <StickyBannerFooter />
      </div>
    </CartProvider>
  );
}
