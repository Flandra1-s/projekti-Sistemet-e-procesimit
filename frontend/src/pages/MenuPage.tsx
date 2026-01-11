import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';
import MenuItemForm from '../components/menu/MenuItemForm';
import ConfirmDeleteDialog from '../components/menu/ConfirmDeleteDialog';
import MenuFiltersBar from '../components/menu/MenuFiltersBar';
import UnifiedMenuGrid from '../components/menu/UnifiedMenuGrid';
import MenuManagementLayout from '../components/menu/MenuManagementLayout';
import { menuService } from '../services/menuService';
import type { MenuItem, MenuItemCreate, MenuItemUpdate } from '../types/menu';

interface Notification {
  type: 'success' | 'error' | 'info';
  message: string;
}

type SortOption = 'name' | 'price' | 'newest' | 'price-desc';
type AvailabilityFilter = 'all' | 'available' | 'unavailable';

export default function MenuPage() {
  const queryClient = useQueryClient();
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<MenuItem | null>(null);
  
  // Notification state
  const [notification, setNotification] = useState<Notification | null>(null);
  
  // Toggle state for optimistic updates
  const [isToggling, setIsToggling] = useState<number | null>(null);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => menuService.listMenuItems({ page_size: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: ({ payload, imageFile }: { payload: MenuItemCreate; imageFile?: File }) => 
      menuService.createMenuItem(payload).then(async (item) => {
        // Upload image if provided
        if (imageFile) {
          await menuService.uploadMenuItemImage(item.id, imageFile);
        }
        return item;
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      setIsCreateModalOpen(false);
      showNotification('success', 'Menu item created successfully');
    },
    onError: (error: unknown) => {
      const axiosError = error as { response?: { status?: number; statusText?: string; data?: { detail?: string | { message?: string } | Array<{ loc?: string[]; msg?: string }> } }; message?: string };
      
      let message = 'Failed to create menu item';
      let shouldKeepModalOpen = false;
      
      if (axiosError.response?.status === 409) {
        // 409 Conflict - duplicate name
        // Extract message from detail object or string
        const detail = axiosError.response?.data?.detail;
        if (detail && typeof detail === 'object' && 'message' in detail && typeof detail.message === 'string') {
          message = detail.message;
        } else if (typeof detail === 'string') {
          message = detail;
        } else {
          message = 'This menu item already exists. Please choose another name.';
        }
        shouldKeepModalOpen = true; // Keep modal open for 409
      } else if (axiosError.response?.status === 422) {
        // 422 Validation error
        const details = axiosError.response?.data?.detail;
        if (Array.isArray(details)) {
          message = details.map((d) => {
            const field = d.loc?.join('.') || 'field';
            return `${field}: ${d.msg || 'Invalid value'}`;
          }).join(', ');
        } else if (typeof details === 'string') {
          message = details;
        } else {
          message = 'Validation error. Please check your input.';
        }
        shouldKeepModalOpen = true; // Keep modal open for validation errors
      } else if (axiosError.response?.status === 500) {
        message = typeof axiosError.response?.data?.detail === 'string' 
          ? axiosError.response.data.detail 
          : 'Server error. Please check backend logs.';
      } else if ((axiosError as { code?: string }).code === 'ERR_NETWORK' || axiosError.message?.includes('CORS')) {
        message = 'Network error. Please ensure backend is running and CORS is configured.';
      } else if (axiosError.response?.data?.detail) {
        message = typeof axiosError.response.data.detail === 'string' 
          ? axiosError.response.data.detail 
          : message;
      }
      
      showNotification('error', message);
      
      // Keep modal open for 409 and 422 errors
      if (!shouldKeepModalOpen) {
        setIsCreateModalOpen(false);
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload, imageFile }: { id: number; payload: MenuItemUpdate; imageFile?: File }) =>
      menuService.updateMenuItem(id, payload).then(async (item) => {
        // Upload image if provided
        if (imageFile) {
          await menuService.uploadMenuItemImage(item.id, imageFile);
        }
        return item;
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      setEditingItem(null);
      showNotification('success', 'Menu item updated successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to update menu item';
      showNotification('error', message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => menuService.deleteMenuItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      setDeleteItem(null);
      showNotification('success', 'Menu item deleted successfully');
    },
    onError: (error: any) => {
      console.error('Delete failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      const message = error.response?.data?.detail || error.message || 'Failed to delete menu item';
      showNotification('error', message);
    },
  });

  const toggleAvailabilityMutation = useMutation({
    mutationFn: ({ id, is_available }: { id: number; is_available: boolean }) =>
      menuService.updateMenuItem(id, { is_available }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      setIsToggling(null);
      showNotification('success', 'Availability updated successfully');
    },
    onError: (error: any) => {
      setIsToggling(null);
      const message = error.response?.data?.detail || 'Failed to update availability';
      showNotification('error', message);
      // Refetch to get correct state
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
    },
  });

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
  };

  const categories = useMemo(() => {
    if (!data?.items) return [];
    const uniqueCategories = new Set(data.items.map((item) => item.category));
    return Array.from(uniqueCategories).sort();
  }, [data]);

  // Filter and sort items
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
      const price = parseFloat(item.price);
      const matchesPriceMin = !priceMin || price >= parseFloat(priceMin);
      const matchesPriceMax = !priceMax || price <= parseFloat(priceMax);
      
      return matchesSearch && matchesCategory && matchesAvailability && matchesPriceMin && matchesPriceMax;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'newest':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case 'price-desc':
          return parseFloat(b.price) - parseFloat(a.price);
        default:
          return 0;
      }
    });

    return filtered;
  }, [data?.items, searchTerm, selectedCategory, availabilityFilter, priceMin, priceMax, sortBy]);

  const handleCreate = (payload: MenuItemCreate, imageFile?: File) => {
    createMutation.mutate({ payload, imageFile });
  };

  const handleUpdate = (payload: MenuItemUpdate, imageFile?: File) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, payload, imageFile });
    }
  };

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate(deleteItem.id);
    }
  };

  const handleToggleAvailability = (item: MenuItem, newValue: boolean) => {
    setIsToggling(item.id);
    toggleAvailabilityMutation.mutate({ id: item.id, is_available: newValue });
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
      showNotification('success', 'Menu items refreshed successfully');
    } catch (error) {
      showNotification('error', 'Failed to refresh menu items');
    }
  };

  // Error State
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-12 border border-gray-200">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <svg
                className="h-16 w-16 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load menu items</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
              There was an error loading the menu items. Please check your connection and try again.
            </p>
            <Button onClick={() => refetch()}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MenuManagementLayout
      title="Menu Management"
      subtitle="Manage items, pricing, availability and categories"
      rightAction={
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          className="whitespace-nowrap shadow-sm"
        >
          <svg
            className="h-5 w-5 inline mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Create Menu Item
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
        viewMode="admin"
        onEdit={setEditingItem}
        onDelete={setDeleteItem}
        onToggleAvailability={handleToggleAvailability}
        isToggling={isToggling}
      />

        {/* Create Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Menu Item"
        >
          <MenuItemForm
            item={null}
            onSubmit={handleCreate}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={createMutation.isPending}
            existingItems={data?.items || []}
            error={
              createMutation.isError && createMutation.error?.response?.status === 409
                ? (createMutation.error?.response?.data?.detail?.message ||
                   (typeof createMutation.error?.response?.data?.detail === 'string'
                     ? createMutation.error?.response?.data?.detail
                     : 'Menu item already exists'))
                : null
            }
          />
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          title="Edit Menu Item"
        >
          {editingItem && (
            <MenuItemForm
              item={editingItem}
              onSubmit={handleUpdate}
              onCancel={() => setEditingItem(null)}
            />
          )}
        </Modal>

        {/* Delete Confirmation Dialog */}
        <ConfirmDeleteDialog
          isOpen={!!deleteItem}
          itemName={deleteItem?.name || ''}
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
          isDeleting={deleteMutation.isPending}
        />
    </MenuManagementLayout>
  );
}
