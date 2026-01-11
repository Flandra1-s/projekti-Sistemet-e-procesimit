import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import StatusBadge from '../components/orders/StatusBadge';
import { ordersService } from '../services/ordersService';
import { authService } from '../services/authService';
import type { OrderStatus } from '../types/order';

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function OrdersPage() {
  const [notification, setNotification] = useState<Notification | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const queryClient = useQueryClient();
  const location = useLocation();
  const user = authService.getUser();
  const isAdmin = user?.role === 'ADMIN';
  
  // Determine base path for order links based on current route
  const getOrderDetailPath = (orderId: number) => {
    if (location.pathname.startsWith('/admin')) {
      return `/admin/orders/${orderId}`;
    } else if (location.pathname.startsWith('/staff')) {
      return `/staff/orders/${orderId}`;
    } else if (location.pathname.startsWith('/guest')) {
      return `/guest/orders/${orderId}`;
    }
    return `/orders/${orderId}`; // fallback
  };

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersService.listOrders({ page: 1, page_size: 100 }),
    staleTime: 0, // Always consider data stale, allow refetch
    refetchOnWindowFocus: false, // Don't auto-refetch on window focus
  });

  const statusMutation = useMutation({
    mutationFn: ({ orderId, newStatus }: { orderId: number; newStatus: OrderStatus }) =>
      ordersService.updateOrderStatus(orderId, { status: newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      showNotification('success', 'Status updated');
    },
    onError: (error: any) => {
      const statusCode = error?.response?.status;
      const errorDetail = error?.response?.data?.detail || 'Failed to update order status';
      
      // Provide user-friendly error messages
      let userMessage = errorDetail;
      if (statusCode === 409) {
        if (errorDetail.includes('already in status')) {
          userMessage = `Order is already ${errorDetail.split(': ')[1] || 'in that status'}`;
        } else {
          userMessage = 'Cannot change status. ' + errorDetail;
        }
      } else if (statusCode === 404) {
        userMessage = 'Order not found';
      } else if (statusCode === 400) {
        userMessage = 'Invalid status value';
      }
      
      showNotification('error', userMessage);
    },
  });

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRefresh = async () => {
    try {
      const result = await refetch();
      if (result.isSuccess) {
        setLastRefreshedAt(new Date());
        showNotification('success', 'Orders refreshed successfully');
      } else if (result.isError) {
        showNotification('error', 'Failed to refresh orders. Please try again.');
      }
    } catch (err) {
      showNotification('error', 'Failed to refresh orders. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Alert type="error">Failed to load orders. Please try again.</Alert>
        <Button onClick={() => refetch()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <Link to="/orders/new">
          <Button variant="primary">Create New Order</Button>
        </Link>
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

      <div className="mb-4 flex items-center gap-4">
        <Button
          variant="secondary"
          onClick={handleRefresh}
          disabled={isRefetching || isLoading}
        >
          {isRefetching ? 'Refreshing...' : 'Refresh'}
        </Button>
        {lastRefreshedAt && (
          <span className="text-sm text-gray-500">
            Last refreshed: {lastRefreshedAt.toLocaleTimeString()}
          </span>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <Table headers={['Order ID', 'Date', 'Status', 'Total', 'Actions']}>
          {!data || data.items.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                No orders found
              </td>
            </tr>
          ) : (
            data.items.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(order.created_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {isAdmin ? (
                    <select
                      value={order.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as OrderStatus;
                        statusMutation.mutate({ orderId: order.id, newStatus });
                      }}
                      disabled={statusMutation.isPending}
                      className="h-9 px-3 text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="NEW">New</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELED">Canceled</option>
                    </select>
                  ) : (
                    <StatusBadge status={order.status} />
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${parseFloat(order.total_amount).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    to={getOrderDetailPath(order.id)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))
          )}
        </Table>
      </div>
    </div>
  );
}
