import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Toast from '../../components/ui/Toast';
import MenuFiltersBar from '../../components/menu/MenuFiltersBar';
import UnifiedMenuGrid from '../../components/menu/UnifiedMenuGrid';
import MenuManagementLayout from '../../components/menu/MenuManagementLayout';
import { useCart } from '../../context/CartContext';
import { menuService } from '../../services/menuService';
import type { MenuItem } from '../../types/menu';

type SortOption = 'name' | 'price' | 'newest' | 'price-desc';
type AvailabilityFilter = 'all' | 'available' | 'unavailable';

interface Notification {
  type: 'success' | 'error' | 'info';
  message: string;
}

export default function GuestMenuPage() {
  const navigate = useNavigate();
  const { cartCount, addToCart } = useCart();
  
  // Filter states - EXACTLY like Admin
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  
  const [notification, setNotification] = useState<Notification | null>(null);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['menuItems'],
    queryFn: async () => {
      try {
        console.log('[GuestMenu] Fetching menu items...');
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
        console.log('[GuestMenu] API Base URL:', baseURL);
        console.log('[GuestMenu] Full request URL:', `${baseURL}/menu-items?page_size=100`);
        
        const result = await menuService.listMenuItems({ page_size: 100 });
        
        console.log('[GuestMenu] Response status: Success');
        console.log('[GuestMenu] Response data:', {
          total: result?.total,
          itemsCount: result?.items?.length || 0,
          items: result?.items?.slice(0, 3).map(i => ({ id: i.id, name: i.name, is_available: i.is_available })) || []
        });
        
        return result;
      } catch (err: any) {
        console.error('[GuestMenu] API Error:', {
          message: err?.message,
          response: err?.response?.data,
          status: err?.response?.status,
          statusText: err?.response?.statusText,
          config: {
            url: err?.config?.url,
            baseURL: err?.config?.baseURL,
            method: err?.config?.method
          }
        });
        throw err;
      }
    },
  });

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Show error notification if API call fails
  useEffect(() => {
    if (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to load menu items. Please check if the backend server is running.';
      console.error('[GuestMenu] Query error:', error);
      showNotification('error', errorMessage);
    }
  }, [error]);

  const categories = useMemo(() => {
    if (!data?.items) return [];
    const uniqueCategories = new Set(data.items.map((item) => item.category));
    return Array.from(uniqueCategories).sort();
  }, [data]);

  // Filter and sort items - EXACTLY like Admin
  const filteredAndSortedItems = useMemo(() => {
    if (!data?.items) return [];
    
    let filtered = data.items.filter((item) => {
      // Search filter
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Category filter
      const matchesCategory = !selectedCategory || item.category === selectedCategory;
      
      // Availability filter
      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && item.is_available) ||
        (availabilityFilter === 'unavailable' && !item.is_available);
      
      // Price filter
      const itemPrice = parseFloat(item.price);
      const matchesPrice =
        (!priceMin || itemPrice >= parseFloat(priceMin)) &&
        (!priceMax || itemPrice <= parseFloat(priceMax));
      
      return matchesSearch && matchesCategory && matchesAvailability && matchesPrice;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'price-desc':
          return parseFloat(b.price) - parseFloat(a.price);
        case 'newest':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [data?.items, searchTerm, selectedCategory, availabilityFilter, priceMin, priceMax, sortBy]);

  const handleAddToCart = (itemId: number, quantity: number) => {
    const item = data?.items.find((i) => i.id === itemId);
    if (!item) return;

    if (quantity <= 0) {
      showNotification('error', 'Quantity must be at least 1');
      return;
    }

    if (!item.is_available) {
      showNotification('error', 'This item is currently unavailable');
      return;
    }

    addToCart(
      {
        menuItemId: item.id,
        name: item.name,
        price: parseFloat(item.price),
      },
      quantity
    );

    showNotification('success', `${item.name} added to cart`);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setAvailabilityFilter('all');
    setPriceMin('');
    setPriceMax('');
    setSortBy('name');
  };

  const handleRefresh = async () => {
    try {
      await refetch();
      showNotification('success', 'Menu refreshed successfully');
    } catch (error) {
      showNotification('error', 'Failed to refresh menu');
    }
  };

  return (
    <MenuManagementLayout
      title="Menu Management"
      subtitle="Manage items, pricing, availability and categories"
      rightAction={
        <Button
          variant="primary"
          onClick={() => navigate('/guest/order')}
          className="whitespace-nowrap shadow-sm"
        >
          View Cart ({cartCount})
        </Button>
      }
      filtersSlot={
        <MenuFiltersBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          availabilityFilter={availabilityFilter}
          onAvailabilityChange={setAvailabilityFilter}
          priceMin={priceMin}
          onPriceMinChange={setPriceMin}
          priceMax={priceMax}
          onPriceMaxChange={setPriceMax}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onReset={handleResetFilters}
          onRefresh={handleRefresh}
          categories={categories}
          isRefreshing={isRefetching}
          showPriceFilter={true}
        />
      }
      resultsCount={
        !isLoading && (
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium text-gray-900">{filteredAndSortedItems.length}</span> of{' '}
              <span className="font-medium text-gray-900">{data?.total || 0}</span> menu items
            </div>
          </div>
        )
      }
      notification={
        notification && (
          <Toast
            type={notification.type}
            message={notification.message}
            onClose={() => setNotification(null)}
          />
        )
      }
    >
      <UnifiedMenuGrid
        items={filteredAndSortedItems}
        isLoading={isLoading}
        viewMode="guest"
        onAddToCart={handleAddToCart}
      />
    </MenuManagementLayout>
  );
}
