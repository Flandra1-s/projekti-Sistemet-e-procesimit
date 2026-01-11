import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import { useCart } from '../../context/CartContext';
import { ordersService } from '../../services/ordersService';
import { getOrCreateGuestId } from '../../utils/guestId';

export default function GuestOrderPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const createOrderMutation = useMutation({
    mutationFn: (payload: { items: Array<{ menu_item_id: number; quantity: number }>; customer_name?: string; guest_id?: string }) =>
      ordersService.createOrder(payload),
    onSuccess: (order) => {
      clearCart();
      showNotification('success', 'Order placed successfully!');
      // Navigate to orders list page after success
      setTimeout(() => {
        navigate('/guest/orders', { replace: true });
      }, 1500);
    },
    onError: (error: unknown) => {
      // Extract error message from response
      let errorMessage = 'Failed to place order';
      const axiosError = error as { response?: { data?: { detail?: string | Array<{ loc?: string[]; msg?: string }> } }; message?: string };
      
      if (axiosError.response?.data?.detail) {
        if (typeof axiosError.response.data.detail === 'string') {
          errorMessage = axiosError.response.data.detail;
        } else if (Array.isArray(axiosError.response.data.detail)) {
          // Handle validation errors
          errorMessage = axiosError.response.data.detail.map((err) => 
            `${err.loc?.join('.')}: ${err.msg || 'Invalid value'}`
          ).join(', ');
        }
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
      
      showNotification('error', errorMessage);
    },
  });

  const handleUpdateQuantity = (menuItemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(menuItemId);
    } else {
      updateQuantity(menuItemId, newQuantity);
    }
  };

  const handleRemoveItem = (menuItemId: number) => {
    removeFromCart(menuItemId);
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      showNotification('error', 'Your cart is empty');
      return;
    }

    const guestId = getOrCreateGuestId();

    const payload: {
      items: Array<{ menu_item_id: number; quantity: number }>;
      customer_name?: string;
      guest_id?: string;
    } = {
      items: cart.map((item) => ({
        menu_item_id: item.menuItemId,
        quantity: item.quantity,
      })),
      guest_id: guestId,
    };

    if (customerName && customerName.trim()) {
      payload.customer_name = customerName.trim();
    }

    createOrderMutation.mutate(payload);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Cart</h1>
        <Button variant="secondary" onClick={() => navigate('/guest/menu')}>
          Continue Shopping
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

      {cart.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <p className="text-gray-600 mb-4">Your cart is empty</p>
          <Button variant="primary" onClick={() => navigate('/guest/menu')}>
            Browse Menu
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
            <Table headers={['Item', 'Price', 'Quantity', 'Subtotal', 'Action']}>
              {cart.map((item) => (
                <tr key={item.menuItemId}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.menuItemId, item.quantity - 1)}
                        className="px-2 py-1 border rounded hover:bg-gray-100"
                      >
                        −
                      </button>
                      <span className="w-12 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.menuItemId, item.quantity + 1)}
                        className="px-2 py-1 border rounded hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleRemoveItem(item.menuItemId)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="mb-4">
              <Input
                label="Customer Name (Optional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>

            <div className="flex justify-between items-center mb-4 pt-4 border-t">
              <span className="text-lg font-semibold text-gray-900">Total:</span>
              <span className="text-2xl font-bold text-gray-900">${cartTotal.toFixed(2)}</span>
            </div>

            <Button
              variant="primary"
              className="w-full"
              onClick={handlePlaceOrder}
              disabled={createOrderMutation.isPending}
            >
              {createOrderMutation.isPending ? 'Placing Order...' : 'Place Order'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

