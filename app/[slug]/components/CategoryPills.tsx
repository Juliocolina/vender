'use client';

interface Category {
  id: string;
  name: string;
  image_url?: string;
}

interface CategoryPillsProps {
  categories: Category[];
  selectedCategory?: string;
  onCategorySelect: (categoryId: string | undefined) => void;
}

export function CategoryPills({ categories, selectedCategory, onCategorySelect }: CategoryPillsProps) {
  if (categories.length === 0) return null;

  return (
    <section className="py-2">
      <h2 className="text-sm font-bold text-gray-800 mb-2 px-1">Categorías</h2>
      <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
        <button
          onClick={() => onCategorySelect(undefined)}
          className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${
            !selectedCategory
              ? 'bg-vender-blue text-white'
              : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-vender-gold'
          }`}
        >
          <span>🏷️</span>
          <span>Todas</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onCategorySelect(cat.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${
              selectedCategory === cat.id
                ? 'bg-vender-blue text-white'
                : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-vender-gold'
            }`}
          >
            {cat.image_url ? (
              <img src={cat.image_url} alt={cat.name} className="w-5 h-5 rounded-full object-cover" />
            ) : (
              <span>🏷️</span>
            )}
            <span>{cat.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
