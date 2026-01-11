/**
 * Image mapping for menu items
 * Maps menu item names to image file paths in /public/images/
 * 
 * Usage: Images should be placed in frontend/public/images/
 * Format: Use lowercase, hyphenated filenames (e.g., americano.jpg)
 */

export const MENU_IMAGE_MAP: Record<string, string> = {
  // Coffee items
  'americano': '/images/americano.jpg',
  'espresso': '/images/espresso.jpg',
  'latte': '/images/latte.jpg',
  'cappuccino': '/images/cappuccino.jpg',
  'macchiato': '/images/macchiato.jpg',
  'mocha': '/images/mocha.jpg',
  
  // Tea items
  'mint tea': '/images/mint-tea.jpg',
  'lemon tea': '/images/lemon-tea.jpg',
  'rooibos tea': '/images/rooibos-tea.jpg',
  'jasmine tea': '/images/jasmine-tea.jpg',
  'ginger tea': '/images/ginger-tea.jpg',
  'tea': '/images/tea.jpg',
  
  // Desserts
  'waffle': '/images/waffle.jpg',
  'waffles': '/images/waffle.jpg',
  'pancake': '/images/pancake.jpg',
  'pancakes': '/images/pancake.jpg',
  'tiramisu': '/images/tiramisu.jpg',
  'cheesecake': '/images/cheesecake.jpg',
  'chocolate cake': '/images/chocolate-cake.jpg',
  'brownie': '/images/brownie.jpg',
  'brownies': '/images/brownie.jpg',
  'donut': '/images/donut.jpg',
  'donuts': '/images/donut.jpg',
};

/**
 * Get image URL for a menu item
 * Priority:
 * 1. item.image_url (from database)
 * 2. Name-based mapping (from MENU_IMAGE_MAP)
 * 3. null (will show placeholder)
 */
export function getMenuItemImageUrl(itemName: string, imageUrl?: string | null): string | null {
  // First, use image_url from database if available
  if (imageUrl) {
    return normalizeImagePath(imageUrl);
  }
  
  // Fallback: Try to match by name
  const name = itemName.toLowerCase().trim();
  
  // Direct match
  if (MENU_IMAGE_MAP[name]) {
    return MENU_IMAGE_MAP[name];
  }
  
  // Partial match - check if name contains any key (longest match first)
  const sortedKeys = Object.keys(MENU_IMAGE_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (name.includes(key)) {
      return MENU_IMAGE_MAP[key];
    }
  }
  
  return null;
}

/**
 * Normalize image path for Vite public folder
 * Ensures path starts with /images/ and is absolute
 */
export function normalizeImagePath(path: string): string {
  let normalized = path.trim();
  
  // Remove leading ./ or ../
  normalized = normalized.replace(/^\.\//, '').replace(/^\.\.\//, '');
  
  // If it doesn't start with /, assume it's in /images/
  if (!normalized.startsWith('/')) {
    normalized = `/images/${normalized}`;
  }
  
  // Ensure it's in the images folder
  if (!normalized.startsWith('/images/')) {
    normalized = `/images/${normalized.replace(/^\//, '')}`;
  }
  
  return normalized;
}

