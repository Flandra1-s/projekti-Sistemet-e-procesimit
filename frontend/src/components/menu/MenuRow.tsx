import { useState } from 'react';
import Badge from '../ui/Badge';
import Switch from '../ui/Switch';
import Tooltip from '../ui/Tooltip';
import MenuItemThumbnail from './MenuItemThumbnail';
import type { MenuItem } from '../../types/menu';

interface MenuRowProps {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleAvailability: (item: MenuItem, newValue: boolean) => void;
  isToggling?: boolean;
}

export default function MenuRow({
  item,
  onEdit,
  onDelete,
  onToggleAvailability,
  isToggling = false,
}: MenuRowProps) {
  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <tr className="hover:bg-gray-50 transition-colors border-b border-gray-200">
      {/* Thumbnail */}
      <td className="px-6 py-4">
        <MenuItemThumbnail imageUrl={null} name={item.name} />
      </td>

      {/* Item Info */}
      <td className="px-6 py-4">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-gray-900">{item.name}</div>
          {item.description && (
            <div className="text-sm text-gray-500 mt-1 max-w-md truncate" title={item.description}>
              {item.description}
            </div>
          )}
        </div>
      </td>

      {/* Category */}
      <td className="px-6 py-4 whitespace-nowrap">
        <Badge variant="info">{item.category}</Badge>
      </td>

      {/* Price */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{formatPrice(item.price)}</div>
      </td>

      {/* Availability */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <Switch
            checked={item.is_available}
            onChange={(e) => onToggleAvailability(item, e.target.checked)}
            disabled={isToggling}
            aria-label={`Toggle availability for ${item.name}`}
          />
          <Badge variant={item.is_available ? 'success' : 'error'}>
            {item.is_available ? 'Available' : 'Unavailable'}
          </Badge>
        </div>
      </td>

      {/* Last Updated */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-500">{formatDate(item.updated_at)}</div>
      </td>

      {/* Actions */}
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <div className="flex items-center justify-end gap-2">
          <Tooltip content="Edit item">
            <button
              onClick={() => onEdit(item)}
              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
              aria-label={`Edit ${item.name}`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
          </Tooltip>
          <Tooltip content="Delete item">
            <button
              onClick={() => onDelete(item)}
              className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
              aria-label={`Delete ${item.name}`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      </td>
    </tr>
  );
}

