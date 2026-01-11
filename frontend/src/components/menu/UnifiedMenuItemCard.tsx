import { useState } from 'react';
import Switch from '../ui/Switch';
import Tooltip from '../ui/Tooltip';
import Button from '../ui/Button';
import QuantityStepper from '../cart/QuantityStepper';
import type { MenuItem } from '../../types/menu';

interface UnifiedMenuItemCardProps {
  item: MenuItem;
  viewMode: 'admin' | 'guest';
  // Admin actions
  onEdit?: (item: MenuItem) => void;
  onDelete?: (item: MenuItem) => void;
  onToggleAvailability?: (item: MenuItem, newValue: boolean) => void;
  isToggling?: boolean;
  // Guest actions
  onAddToCart?: (itemId: number, quantity: number) => void;
  initialQuantity?: number;
}

export default function UnifiedMenuItemCard({
  item,
  viewMode,
  onEdit,
  onDelete,
  onToggleAvailability,
  isToggling = false,
  onAddToCart,
  initialQuantity = 1,
}: UnifiedMenuItemCardProps) {
  const [quantity, setQuantity] = useState(initialQuantity);

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const handleQuantityChange = (value: number) => {
    const newQuantity = Math.max(1, Math.min(99, value));
    setQuantity(newQuantity);
  };

  const handleAddToCartClick = () => {
    if (onAddToCart && quantity > 0) {
      onAddToCart(item.id, quantity);
      setQuantity(1); // Reset after adding
    }
  };

  return (
    <div className="h-full flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow min-h-[340px] overflow-hidden">
      {/* Card Content - Flex 1 */}
      <div className="flex-1 flex flex-col p-4 overflow-hidden min-h-0 min-w-0">
        {/* Category Badge */}
        <div className="mb-2">
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            {item.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 line-clamp-1 mb-2" title={item.name}>
          {item.name}
        </h3>

        {/* Description - Consistent min-height for both Admin and Guest */}
        <div className="mb-3 min-h-[40px]">
          {item.description ? (
            <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed" title={item.description}>
              {item.description}
            </p>
          ) : (
            <p className="text-sm text-slate-400 italic line-clamp-2 leading-relaxed">No description</p>
          )}
        </div>

        {/* Price */}
        <div className="mb-3">
          <span className="text-lg font-bold text-blue-600">
            {formatPrice(item.price)}
          </span>
        </div>
      </div>

      {/* Footer - Pinned at bottom */}
      {viewMode === 'admin' ? (
        <footer className="mt-auto border-t border-gray-200 p-4 flex items-center justify-between gap-3 flex-nowrap">
          {/* Left: Availability Badge */}
          {item.is_available ? (
            <span className="inline-flex items-center justify-center rounded-full bg-green-100 text-green-700 text-xs px-2 py-[3px] h-[22px] font-medium">
              Available
            </span>
          ) : (
            <span className="inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-600 text-xs px-2 py-[3px] h-[22px] font-medium">
              Unavailable
            </span>
          )}

          {/* Right: Admin Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Small Switch */}
            <div className="scale-75 origin-center">
              <Switch
                checked={item.is_available}
                onChange={(e) => onToggleAvailability?.(item, e.target.checked)}
                disabled={isToggling}
                aria-label={`Toggle availability for ${item.name}`}
              />
            </div>
            
            {/* Edit Icon Button */}
            <Tooltip content="Edit item">
              <button
                onClick={() => onEdit?.(item)}
                className="w-8 h-8 flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-gray-100 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                aria-label={`Edit ${item.name}`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            </Tooltip>
            
            {/* Delete Icon Button */}
            <Tooltip content="Delete item">
              <button
                onClick={() => onDelete?.(item)}
                className="w-8 h-8 flex items-center justify-center text-red-600 hover:text-red-700 hover:bg-gray-100 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                aria-label={`Delete ${item.name}`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </Tooltip>
          </div>
        </footer>
      ) : (
        <footer className="mt-auto border-t border-gray-200 p-4 flex flex-wrap items-center justify-center gap-3">
          {/* Availability Badge */}
          {item.is_available ? (
            <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              Available
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Unavailable
            </span>
          )}

          {/* Quantity Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <QuantityStepper
              value={quantity}
              min={1}
              max={99}
              disabled={!item.is_available}
              onChange={handleQuantityChange}
            />
          </div>

          {/* Add to Cart Button */}
          <Button
            variant="primary"
            onClick={handleAddToCartClick}
            disabled={!item.is_available}
            className="h-9 rounded-md bg-blue-600 px-4 py-0 text-white hover:bg-blue-700 whitespace-nowrap flex-shrink-0"
          >
            Add to Cart
          </Button>
        </footer>
      )}
    </div>
  );
}
