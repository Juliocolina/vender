'use client';

import { useState, useEffect, useRef } from 'react';

interface Banner {
  id: string;
  image_url: string;
  category_id?: string;
  category_name?: string;
}

interface PromotionalBannersProps {
  banners: Banner[];
  onCategoryClick?: (categoryId: string | undefined) => void;
}

export function PromotionalBanners({ banners, onCategoryClick }: PromotionalBannersProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Rotación automática cada 5 segundos
  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length, isPaused]);

  // Scroll automático suave
  useEffect(() => {
    if (sliderRef.current) {
      const scrollPosition = currentIndex * sliderRef.current.offsetWidth;
      sliderRef.current.scrollTo({
        left: scrollPosition,
        behavior: 'smooth'
      });
    }
  }, [currentIndex]);

  if (banners.length === 0) return null;

  const handleClick = (banner: Banner) => {
    if (onCategoryClick) {
      onCategoryClick(banner.category_id);
    }
  };

  return (
    <div 
      className="relative w-full bg-gray-100 overflow-hidden rounded-2xl my-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setTimeout(() => setIsPaused(false), 2000)}
    >
      {/* Slider horizontal */}
      <div 
        ref={sliderRef}
        className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
        style={{ 
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="flex-shrink-0 w-full max-h-56 sm:max-h-72 relative snap-start cursor-pointer"
            onClick={() => handleClick(banner)}
          >
            <img
              src={banner.image_url}
              alt={banner.category_name || 'Banner promocional'}
              className="w-full h-full object-contain bg-gray-50"
            />
            
            {/* Badge de categoría si existe */}
            {banner.category_name && (
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm">
                <p className="text-xs font-bold text-gray-800">🏷️ {banner.category_name}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Indicadores de carrusel */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 right-3 flex gap-1.5">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-vender-gold w-4' : 'bg-white/80'
              }`}
              aria-label={`Ver banner ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
