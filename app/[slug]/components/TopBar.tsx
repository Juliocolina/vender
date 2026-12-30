'use client';

import { useCart } from '../context/CartContext';

interface TopBarProps {
  storeName: string;
  storeLogo?: string;
  storeDescription?: string;
  onCartClick: () => void;
}

export function TopBar({ 
  storeName, 
  storeLogo, 
  storeDescription,
  onCartClick 
}: TopBarProps) {
  const { itemCount } = useCart();

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-vender-blue text-white shadow-lg">
      <div className="max-w-3xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo y nombre */}
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-white/10 ring-2 ring-vender-gold/50 flex items-center justify-center overflow-hidden flex-shrink-0">
              {storeLogo ? (
                <img src={storeLogo} alt={storeName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl text-white/60">🏪</span>
              )}
            </div>
            <div>
              <h1 className="font-bold text-lg text-white">{storeName}</h1>
              {storeDescription && (
                <p className="text-xs text-white/70 line-clamp-1">{storeDescription}</p>
              )}
            </div>
          </div>

          {/* Acciones */}
          <div className="flex items-center gap-3">
            {/* Carrito */}
            <button
              onClick={onCartClick}
              className="relative p-2.5 bg-vender-gold text-vender-blue rounded-xl hover:bg-vender-gold/90 transition-colors"
              aria-label="Carrito"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-vender-blue text-xs font-bold rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
