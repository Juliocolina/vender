'use client';

import { ProductCard } from './ProductCard';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id?: string;
}

interface ProductsGridProps {
  products: Product[];
  storeWhatsapp?: string;
  selectedCategory?: string;
}

export function ProductsGrid({ products, storeWhatsapp, selectedCategory }: ProductsGridProps) {
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category_id === selectedCategory)
    : products;

  if (filteredProducts.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-6xl mb-4 block opacity-40">📦</span>
        <p className="text-gray-500 font-medium">
          {selectedCategory ? 'No hay productos en esta categoría' : 'Esta tienda aún no tiene productos'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {filteredProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          storeWhatsapp={storeWhatsapp}
        />
      ))}
    </div>
  );
}
