'use client';

import { useState, useEffect } from 'react';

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

  // Rotación automática cada 5 segundos
  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length, isPaused]);

  if (banners.length === 0) return null;

  const handleClick = (banner: Banner) => {
    if (onCategoryClick) {
      onCategoryClick(banner.category_id);
    }
  };

  return (
    <div 
      className="relative w-full bg-slate-50 overflow-hidden rounded-2xl my-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setTimeout(() => setIsPaused(false), 2000)}
    >
      {/* Contenedor con transición fade */}
      <div className="relative max-h-56 sm:max-h-72">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            onClick={() => handleClick(banner)}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out cursor-pointer ${
              index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <img
              src={banner.image_url}
              alt={banner.category_name || 'Banner promocional'}
              className="w-full h-full object-contain"
            />
            
            {/* Badge de categoría si existe */}
            {banner.category_name && (
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm">
                <p className="text-xs font-bold text-gray-800">🏷️ {banner.category_name}</p>
              </div>
            )}
          </div>
        ))}
        
        {/* Espaciador para mantener altura */}
        <div className="w-full" style={{ paddingBottom: '56.25%' }} />
      </div>

      {/* Indicadores de carrusel */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 right-3 flex gap-1.5 z-20">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
              }}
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
