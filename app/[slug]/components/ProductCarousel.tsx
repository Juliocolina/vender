'use client';

import { useRef, useState } from 'react';
import { ProductCard } from './ProductCard';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id?: string;
}

interface ProductCarouselProps {
  title: string;
  products: Product[];
  storeWhatsapp?: string;
}

export function ProductCarousel({ title, products, storeWhatsapp }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  if (products.length === 0) return null;

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = direction === 'left' ? -300 : 300;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkScroll, 300);
  };

  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-sm font-bold text-gray-800">{title}</h2>
        {products.length > 3 && (
          <div className="hidden sm:flex gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!showLeftArrow}
              className={`w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center transition-all ${
                showLeftArrow 
                  ? 'bg-white hover:bg-slate-50 text-gray-700' 
                  : 'bg-slate-50 text-gray-300 cursor-not-allowed'
              }`}
              aria-label="Ver más productos a la izquierda"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!showRightArrow}
              className={`w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center transition-all ${
                showRightArrow 
                  ? 'bg-white hover:bg-slate-50 text-gray-700' 
                  : 'bg-slate-50 text-gray-300 cursor-not-allowed'
              }`}
              aria-label="Ver más productos a la derecha"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product) => (
          <div key={product.id} className="flex-shrink-0 w-40 sm:w-48 snap-start">
            <ProductCard product={product} storeWhatsapp={storeWhatsapp} />
          </div>
        ))}
      </div>
    </section>
  );
}
