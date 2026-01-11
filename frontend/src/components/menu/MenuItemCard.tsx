import { useState, useEffect } from 'react';
import Badge from '../ui/Badge';
import Switch from '../ui/Switch';
import Tooltip from '../ui/Tooltip';
import { getMenuItemImageUrl } from '../../utils/imageMapping';
import type { MenuItem } from '../../types/menu';

// Get API base URL from environment or default
// For images served from backend static files, we need the base URL without /api/v1
const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8000';

interface MenuItemCardProps {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleAvailability: (item: MenuItem, newValue: boolean) => void;
  isToggling?: boolean;
}

export default function MenuItemCard({
  item,
  onEdit,
  onDelete,
  onToggleAvailability,
  isToggling = false,
}: MenuItemCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isImageVisible, setIsImageVisible] = useState(false);

  // Get image URL - ONLY use item.image_url if it exists and is valid
  useEffect(() => {
    let url: string | null = null;
    let shouldShow = false;
    
    // Only use image_url if it exists and is not empty
    if (item.image_url && item.image_url.trim()) {
      // Priority 1: Backend image_url (starts with /static)
      if (item.image_url.startsWith('/static')) {
        // Use backend URL (without /api/v1)
        url = `${API_BASE}${item.image_url}`;
        shouldShow = true;
      } 
      // Priority 2: Legacy image_url (absolute path)
      else if (item.image_url.startsWith('/')) {
        url = item.image_url;
        shouldShow = true;
      }
      // Priority 3: Relative path - use name-based mapping as fallback
      else {
        const mappedUrl = getMenuItemImageUrl(item.name, item.image_url);
        if (mappedUrl) {
          url = mappedUrl;
          shouldShow = true;
        }
      }
    }
    
    setImageUrl(url);
    setIsImageVisible(shouldShow);
  }, [item.image_url, item.name]);

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const handleImageError = () => {
    // Hide image completely on error - no placeholder
    setIsImageVisible(false);
  };

  const handleImageLoad = () => {
    // Image loaded successfully - ensure it's visible
    setIsImageVisible(true);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* Image Section - Only render if image exists and is visible */}
      {imageUrl && isImageVisible && (
        <div className="relative w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
          <img
            src={imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={handleImageError}
            onLoad={handleImageLoad}
            loading="lazy"
          />
          {/* Category Badge Overlay */}
          <div className="absolute top-3 left-3">
            <Badge variant="info">{item.category}</Badge>
          </div>
        </div>
      )}
      
      {/* Category Badge - Show outside image if no image */}
      {(!imageUrl || !isImageVisible) && (
        <div className="px-4 pt-4">
          <Badge variant="info">{item.category}</Badge>
        </div>
      )}

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Name and Description */}
        <div className="mb-3">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate" title={item.name}>
            {item.name}
          </h3>
          {item.description && (
            <p className="text-sm text-gray-500 line-clamp-2" title={item.description}>
              {item.description}
            </p>
          )}
        </div>

        {/* Price */}
        <div className="mb-4">
          <span className="text-xl font-bold text-blue-600">
            {formatPrice(item.price)}
          </span>
        </div>

        {/* Availability Section */}
        <div className="mt-auto pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                checked={item.is_available}
                onChange={(e) => onToggleAvailability(item, e.target.checked)}
                disabled={isToggling}
                aria-label={`Toggle availability for ${item.name}`}
              />
              {item.is_available ? (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                  Available
                </span>
              ) : (
                <Badge variant="error">
                  Unavailable
                </Badge>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1">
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
          </div>
        </div>
      </div>
    </div>
  );
}
