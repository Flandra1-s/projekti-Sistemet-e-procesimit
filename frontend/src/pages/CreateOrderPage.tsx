import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Alert from '../components/ui/Alert';
import Table from '../components/ui/Table';
import { menuService } from '../services/menuService';
import { ordersService } from '../services/ordersService';
import { authService } from '../services/authService';
import type { MenuItem } from '../types/menu';
import type { OrderItemCreate } from '../types/order';

interface OrderItem {
  menu_item_id: number;
  menu_item_name: string;
  price: number;
  quantity: number;
}

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);

  const { data: menuData, isLoading: menuLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => menuService.listMenuItems({ page_size: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (payload: { items: OrderItemCreate[] }) => ordersService.createOrder(payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      showNotification('success', 'Order created successfully');
      setTimeout(() => {
        const user = authService.getUser();
        const isGuest = authService.isGuestMode();
        
        if (isGuest) {
          // Guest can't view order details, redirect to menu
          navigate('/guest/menu', { replace: true });
        } else if (user?.role === 'ADMIN') {
          navigate(`/admin/orders/${order.id}`);
        } else if (user?.role === 'STAFF') {
          navigate(`/staff/orders/${order.id}`);
        } else {
          navigate(`/orders/${order.id}`);
        }
      }, 1500);
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to create order';
      showNotification('error', message);
    },
  });

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const availableMenuItems = useMemo(() => {
    if (!menuData?.items) return [];
    return menuData.items.filter((item) => item.is_available);
  }, [menuData]);

  const addItem = () => {
    if (!selectedMenuItemId || quantity < 1) return;

    const menuItem = availableMenuItems.find((item) => item.id === selectedMenuItemId);
    if (!menuItem) return;

    const existingIndex = orderItems.findIndex(
      (item) => item.menu_item_id === selectedMenuItemId
    );

    if (existingIndex >= 0) {
      const updated = [...orderItems];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + quantity,
      };
      setOrderItems(updated);
    } else {
      setOrderItems([
        ...orderItems,
        {
          menu_item_id: selectedMenuItemId,
          menu_item_name: menuItem.name,
          price: parseFloat(menuItem.price),
          quantity,
        },
      ]);
    }

    setSelectedMenuItemId(0);
    setQuantity(1);
  };

  const removeItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const updateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    const updated = [...orderItems];
    updated[index] = { ...updated[index], quantity: newQuantity };
    setOrderItems(updated);
  };

  const totalAmount = useMemo(() => {
    return orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [orderItems]);

  const handleSubmit = () => {
    if (orderItems.length === 0) {
      showNotification('error', 'Please add at least one item to the order');
      return;
    }

    const payload = {
      items: orderItems.map((item) => ({
        menu_item_id: item.menu_item_id,
        quantity: item.quantity,
      })),
    };

    createMutation.mutate(payload);
  };

  if (menuLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600">Loading menu items...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Button variant="secondary" onClick={() => {
          const user = authService.getUser();
          if (user?.role === 'ADMIN') {
            navigate('/admin/orders');
          } else {
            navigate('/orders');
          }
        }}>
          ← Back to Orders
        </Button>
      </div>

      {notification && (
        <Alert
          type={notification.type}
          onClose={() => setNotification(null)}
          className="mb-4"
        >
          {notification.message}
        </Alert>
      )}

      <h1 className="text-2xl font-bold mb-6">Create New Order</h1>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Add Items</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="menuItemId" className="block text-sm font-medium text-gray-700 mb-1">
              Menu Item
            </label>
            <select
              id="menuItemId"
              name="menuItemId"
              value={selectedMenuItemId}
              onChange={(e) => setSelectedMenuItemId(parseInt(e.target.value, 10))}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            >
              <option value={0}>Select menu item</option>
              {availableMenuItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} - ${parseFloat(item.price).toFixed(2)}
                </option>
              ))}
            </select>
          </div>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            value={quantity.toString()}
            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
            placeholder="Quantity"
            label="Quantity"
          />
          <div className="flex items-end">
            <Button variant="primary" onClick={addItem} disabled={!selectedMenuItemId}>
              Add Item
            </Button>
          </div>
        </div>
      </div>

      {orderItems.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Order Items</h2>
          <Table headers={['Item', 'Price', 'Quantity', 'Line Total', 'Actions']}>
            {orderItems.map((item, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {item.menu_item_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${item.price.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(index, item.quantity - 1)}
                      className="px-2 py-1 border rounded"
                    >
                      −
                    </button>
                    <span className="w-12 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(index, item.quantity + 1)}
                      className="px-2 py-1 border rounded"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => removeItem(index)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </Table>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total:</span>
              <span className="text-xl font-bold text-gray-900">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-2">
        <Button variant="secondary" onClick={() => {
          const user = authService.getUser();
          if (user?.role === 'ADMIN') {
            navigate('/admin/orders');
          } else {
            navigate('/client/orders');
          }
        }}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={orderItems.length === 0 || createMutation.isPending}
        >
          {createMutation.isPending ? 'Creating...' : 'Create Order'}
        </Button>
      </div>
    </div>
  );
}

