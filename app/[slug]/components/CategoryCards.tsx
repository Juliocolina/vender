'use client';

interface Category {
  id: string;
  name: string;
  image_url?: string;
  productos_count?: number;
}

interface CategoryCardsProps {
  categories: Category[];
  onCategorySelect: (categoryId: string) => void;
}

export function CategoryCards({ categories, onCategorySelect }: CategoryCardsProps) {
  if (categories.length === 0) return null;

  return (
    <section className="py-3">
      <h2 className="text-sm font-bold text-gray-800 mb-3 px-1">Categorías</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onCategorySelect(cat.id)}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-vender-gold/50 transition-all group text-left"
          >
            <div className="aspect-square bg-slate-50 relative overflow-hidden">
              {cat.image_url ? (
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl opacity-40">
                  🏷️
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="font-bold text-gray-800 text-sm truncate">{cat.name}</p>
              {cat.productos_count !== undefined && (
                <p className="text-xs text-gray-500 mt-0.5">{cat.productos_count} productos</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
