'use client';

import { useState } from 'react';
import { useCart } from '../context/CartContext';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
}

interface ProductCardProps {
  product: Product;
  storeWhatsapp?: string;
}

export function ProductCard({ product, storeWhatsapp }: ProductCardProps) {
  const { addItem } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
      });
    }
    setQuantity(1);
    setSelectedProduct(null);
  };

  const handleWhatsAppInquiry = () => {
    if (!storeWhatsapp) return;
    const mensaje = encodeURIComponent(
      `¡Hola! Me interesa el producto: ${product.name} ($${product.price.toFixed(2)})`
    );
    const whatsappUrl = storeWhatsapp.startsWith('http') 
      ? storeWhatsapp 
      : `https://wa.me/${storeWhatsapp.replace(/\D/g, '')}`;
    window.open(`${whatsappUrl}?text=${mensaje}`, '_blank');
  };

  return (
    <>
      <button
        onClick={() => setSelectedProduct(product)}
        className="w-full bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-vender-gold/50 transition-all text-left"
      >
        <div className="aspect-square bg-slate-50 p-3 flex items-center justify-center">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-5xl opacity-30">📦</span>
          )}
        </div>

        <div className="p-3">
          <p className="font-bold text-gray-800 truncate text-sm">{product.name}</p>
          <p className="text-vender-blue font-bold text-lg mt-1">
            ${product.price.toFixed(2)}
          </p>
        </div>
      </button>

      {/* Modal de producto */}
      {selectedProduct && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div 
            className="bg-white w-full sm:max-w-md sm:rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Imagen del producto */}
            <div className="aspect-square bg-slate-50 p-6 flex items-center justify-center relative">
              {selectedProduct.image_url ? (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-7xl opacity-30">📦</span>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center"
                aria-label="Cerrar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Información del producto */}
            <div className="p-5 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{selectedProduct.name}</h3>
                <p className="text-2xl font-bold text-vender-blue mt-2">
                  ${selectedProduct.price.toFixed(2)}
                </p>
              </div>

              {selectedProduct.description && (
                <p className="text-sm text-gray-600 leading-relaxed">
                  {selectedProduct.description}
                </p>
              )}

              {/* Selector de cantidad */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">Cantidad:</span>
                <div className="flex items-center border border-slate-200 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-gray-600 hover:bg-slate-50"
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <span className="px-4 py-2 font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-vender-gold text-vender-blue font-semibold py-3 rounded-xl hover:bg-vender-gold/90 transition-colors"
                >
                  Añadir al carrito
                </button>
                {storeWhatsapp && (
                  <button
                    onClick={handleWhatsAppInquiry}
                    className="w-12 h-12 bg-green-500 hover:bg-green-600 text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
                    aria-label="Consultar por WhatsApp"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
