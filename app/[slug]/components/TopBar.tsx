'use client';

import { useCart } from '../context/CartContext';

interface TopBarProps {
  storeName: string;
  onCartClick: () => void;
}

export function TopBar({ storeName, onCartClick }: TopBarProps) {
  const { itemCount } = useCart();

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-vender-blue text-white h-12 shadow-lg">
      <div className="max-w-3xl mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-vender-gold flex items-center justify-center">
            <span className="text-vender-blue text-xs font-bold">V</span>
          </div>
          <span className="font-bold text-sm">{storeName}</span>
        </div>

        <button
          onClick={onCartClick}
          className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Carrito"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-vender-gold text-vender-blue text-xs font-bold rounded-full flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
