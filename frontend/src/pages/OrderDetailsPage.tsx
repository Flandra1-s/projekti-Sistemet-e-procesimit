import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Select from '../components/ui/Select';
import Input from '../components/ui/Input';
import StatusBadge from '../components/orders/StatusBadge';
import { ordersService } from '../services/ordersService';
import { authService } from '../services/authService';
import type { OrderStatus, PaymentMethod, PaymentStatus, OrderPaymentUpdateRequest } from '../types/order';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ['IN_PROGRESS', 'CANCELED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELED'],
  COMPLETED: [],
  CANCELED: [],
};

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | ''>('');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | ''>('');
  const [transactionId, setTransactionId] = useState('');
  const user = authService.getUser();
  const isAdmin = user?.role === 'ADMIN';

  const orderId = id ? parseInt(id, 10) : 0;

  const { data: order, isLoading: orderLoading, error: orderError } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersService.getOrder(orderId),
    enabled: !!orderId,
    retry: false, // Don't retry on error to show error immediately
  });

  const { data: statusHistory, isLoading: historyLoading, error: historyError } = useQuery({
    queryKey: ['orderStatusHistory', orderId],
    queryFn: () => ordersService.getOrderStatusHistory(orderId),
    enabled: !!orderId,
    retry: false, // Don't retry on error
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: OrderStatus) =>
      ordersService.updateOrderStatus(orderId, { status: newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orderStatusHistory', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setSelectedStatus('');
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

  const paymentMutation = useMutation({
    mutationFn: (payload: OrderPaymentUpdateRequest) =>
      ordersService.updateOrderPayment(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setSelectedPaymentMethod('');
      setSelectedPaymentStatus('');
      setTransactionId('');
      showNotification('success', 'Payment information updated successfully');
    },
    onError: () => {
      showNotification('error', 'Failed to update payment information');
    },
  });

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (orderLoading || historyLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600">Loading order details...</p>
      </div>
    );
  }

  // Handle errors
  if (orderError) {
    const axiosError = orderError as { response?: { status?: number; data?: { error?: { message?: string } } }; message?: string };
    const errorMessage = 
      axiosError?.response?.status === 404
        ? 'Order not found'
        : axiosError?.response?.data?.error?.message || 
          axiosError?.message || 
          'Failed to load order details';
    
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
        <Alert type="error">
          {errorMessage}
          {(orderError as any)?.response?.status === 500 && (
            <div className="mt-2 text-sm">
              Please check the backend logs for details.
            </div>
          )}
        </Alert>
      </div>
    );
  }

  if (!order) {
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
        <Alert type="error">Order not found</Alert>
      </div>
    );
  }

  const allowedStatuses = ALLOWED_TRANSITIONS[order.status] || [];
  const canChangeStatus = allowedStatuses.length > 0;

  return (
    <div>
      <div className="mb-6">
        <Button variant="secondary" onClick={() => {
          const user = authService.getUser();
          if (user?.role === 'ADMIN') {
            navigate('/admin/orders');
          } else {
            navigate('/client/orders');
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

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold mb-2">Order #{order.id}</h1>
            <p className="text-gray-600">Created: {formatDate(order.created_at)}</p>
          </div>
          <div className="text-right">
            {/* Status - Editable for Admin, Read-only for Guest */}
            {isAdmin ? (
              <div className="mb-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={order.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as OrderStatus;
                    statusMutation.mutate(newStatus);
                  }}
                  disabled={statusMutation.isPending}
                  className="h-9 px-3 text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="NEW">New</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELED">Canceled</option>
                </select>
              </div>
            ) : (
              <StatusBadge status={order.status} className="mb-2" />
            )}
            <p className="text-lg font-semibold text-gray-900">
              Total: ${parseFloat(order.total_amount).toFixed(2)} {order.currency || 'USD'}
            </p>
          </div>
        </div>

        {/* Customer Information Card */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Customer Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>
              <span className="ml-2 font-medium">
                {order.customer_name || 'Walk-in Customer'}
              </span>
            </div>
            {order.customer_phone && (
              <div>
                <span className="text-gray-600">Phone:</span>
                <span className="ml-2 font-medium">{order.customer_phone}</span>
              </div>
            )}
            {order.customer_email && (
              <div>
                <span className="text-gray-600">Email:</span>
                <span className="ml-2 font-medium">{order.customer_email}</span>
              </div>
            )}
            {order.created_by && (
              <div>
                <span className="text-gray-600">Created By:</span>
                <span className="ml-2 font-medium capitalize">{order.created_by}</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Information Card */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Payment Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-600">Payment Method:</span>
              <span className="ml-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  order.payment_method === 'CARD' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                }`}>
                  {order.payment_method || 'CASH'}
                </span>
              </span>
            </div>
            <div>
              <span className="text-gray-600">Payment Status:</span>
              <span className="ml-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  order.payment_status === 'PAID' ? 'bg-green-100 text-green-800' :
                  order.payment_status === 'REFUNDED' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.payment_status || 'UNPAID'}
                </span>
              </span>
            </div>
            {order.paid_at && (
              <div>
                <span className="text-gray-600">Paid At:</span>
                <span className="ml-2 font-medium">{formatDate(order.paid_at)}</span>
              </div>
            )}
            {order.transaction_id && (
              <div>
                <span className="text-gray-600">Transaction ID:</span>
                <span className="ml-2 font-medium font-mono text-xs">{order.transaction_id}</span>
              </div>
            )}
            {order.payment_method === 'CARD' && order.payment_status !== 'PAID' && (
              <div className="col-span-2">
                <Alert type="error" className="text-xs">
                  Card payment is not yet marked as paid. Please verify transaction.
                </Alert>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Card */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Order Summary</h2>
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">${parseFloat(order.total_amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-600">Tax:</span>
            <span className="font-medium">$0.00</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-300">
            <span className="text-lg font-semibold">Total:</span>
            <span className="text-lg font-bold">${parseFloat(order.total_amount).toFixed(2)} {order.currency || 'USD'}</span>
          </div>
        </div>

        {canChangeStatus && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-end space-x-2">
              <div className="flex-1">
                <Select
                  label="Change Status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
                >
                  <option value="">Select new status</option>
                  {allowedStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replace(/_/g, ' ')}
                    </option>
                  ))}
                </Select>
              </div>
              <Button
                variant="primary"
                onClick={() => {
                  if (selectedStatus) {
                    statusMutation.mutate(selectedStatus);
                  }
                }}
                disabled={!selectedStatus || statusMutation.isPending}
              >
                Update Status
              </Button>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="text-md font-semibold mb-4">Payment Controls</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <Select
                  label="Payment Method"
                  value={selectedPaymentMethod || order.payment_method || 'CASH'}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                </Select>
              </div>
              <div>
                <Select
                  label="Payment Status"
                  value={selectedPaymentStatus || order.payment_status || 'UNPAID'}
                  onChange={(e) => setSelectedPaymentStatus(e.target.value as PaymentStatus)}
                >
                  <option value="UNPAID">Unpaid</option>
                  <option value="PAID">Paid</option>
                  <option value="REFUNDED">Refunded</option>
                </Select>
              </div>
            </div>
            {(selectedPaymentMethod === 'CARD' || order.payment_method === 'CARD') && (
              <div className="mb-4">
                <Input
                  label="Transaction ID"
                  value={transactionId || order.transaction_id || ''}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction ID"
                />
              </div>
            )}
            <div className="flex space-x-2">
              <Button
                variant="primary"
                onClick={() => {
                  const payload: OrderPaymentUpdateRequest = {
                    payment_method: (selectedPaymentMethod || order.payment_method || 'CASH') as PaymentMethod,
                    payment_status: (selectedPaymentStatus || order.payment_status || 'UNPAID') as PaymentStatus,
                    transaction_id: transactionId || order.transaction_id || null,
                  };
                  if (payload.payment_status === 'PAID' && !order.paid_at) {
                    payload.paid_at = new Date().toISOString();
                  }
                  paymentMutation.mutate(payload);
                }}
                disabled={paymentMutation.isPending}
              >
                {paymentMutation.isPending ? 'Updating...' : 'Update Payment'}
              </Button>
              {order.payment_status !== 'PAID' && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    paymentMutation.mutate({
                      payment_status: 'PAID',
                      paid_at: new Date().toISOString(),
                    });
                  }}
                  disabled={paymentMutation.isPending}
                >
                  Mark as Paid
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Order Items</h2>
        <Table headers={['Item', 'Quantity', 'Unit Price', 'Line Total']}>
          {order.items.map((item) => (
            <tr key={item.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {item.name || `Menu Item #${item.menu_item_id}`}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {item.quantity}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${parseFloat(item.unit_price).toFixed(2)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                ${parseFloat(item.line_total).toFixed(2)}
              </td>
            </tr>
          ))}
        </Table>
      </div>

      {statusHistory && statusHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Status History</h2>
          <Table headers={['From', 'To', 'Changed At', 'Note']}>
            {statusHistory.map((entry, index) => (
              <tr
                key={entry.id}
                className={index === statusHistory.length - 1 ? 'bg-blue-50' : ''}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.old_status || '—'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <StatusBadge status={entry.new_status as OrderStatus} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(entry.changed_at)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {entry.note || '—'}
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}
    </div>
  );
}

