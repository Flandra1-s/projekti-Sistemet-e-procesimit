export interface MenuItem {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: string;
  is_available: boolean;
  image_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MenuItemCreate {
  name: string;
  category: string;
  description?: string | null;
  price: string;
  is_available?: boolean;
}

export interface MenuItemUpdate {
  name?: string;
  category?: string;
  description?: string | null;
  price?: string;
  is_available?: boolean;
}

export interface MenuItemListResponse {
  total: number;
  items: MenuItem[];
}

