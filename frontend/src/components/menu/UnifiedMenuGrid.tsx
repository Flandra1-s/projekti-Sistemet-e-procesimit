import UnifiedMenuItemCard from './UnifiedMenuItemCard';
import type { MenuItem } from '../../types/menu';

interface UnifiedMenuGridProps {
  items: MenuItem[];
  isLoading?: boolean;
  viewMode: 'admin' | 'guest';
  // Admin callbacks
  onEdit?: (item: MenuItem) => void;
  onDelete?: (item: MenuItem) => void;
  onToggleAvailability?: (item: MenuItem, newValue: boolean) => void;
  isToggling?: number | null;
  // Guest callbacks
  onAddToCart?: (itemId: number, quantity: number) => void;
}

export default function UnifiedMenuGrid({
  items,
  isLoading = false,
  viewMode,
  onEdit,
  onDelete,
  onToggleAvailability,
  isToggling = null,
  onAddToCart,
}: UnifiedMenuGridProps) {
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-full">
              <div className="h-full flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden animate-pulse">
                <div className="flex-1 flex flex-col p-4">
                  <div className="h-5 bg-slate-200 rounded w-20 mb-2" />
                  <div className="h-5 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-200 rounded w-full mb-3 min-h-[40px]" />
                  <div className="h-6 bg-slate-200 rounded w-1/3 mb-3" />
                  <div className="flex-grow" />
                  <div className="mt-auto pt-3 px-4 pb-3 border-t border-gray-200">
                    <div className="h-8 bg-slate-200 rounded" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-16 text-center border border-gray-200">
        <div className="flex flex-col items-center">
          <svg
            className="h-20 w-20 text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No menu items found</h3>
          <p className="text-sm text-gray-500 max-w-md">
            {items.length === 0
              ? viewMode === 'admin'
                ? 'Get started by creating your first menu item.'
                : 'No items available at the moment.'
              : 'Try adjusting your filters to see more results.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr items-stretch">
        {items.map((item) => (
          <UnifiedMenuItemCard
            key={item.id}
            item={item}
            viewMode={viewMode}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleAvailability={onToggleAvailability}
            isToggling={isToggling === item.id}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  );
}

