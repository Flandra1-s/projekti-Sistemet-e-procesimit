import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import StatusBadge from '../../components/orders/StatusBadge';
import { ordersService } from '../../services/ordersService';
import { getOrCreateGuestId } from '../../utils/guestId';

export default function GuestOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = id ? parseInt(id, 10) : 0;
  const guestId = getOrCreateGuestId();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['guestOrder', orderId, guestId],
    queryFn: () => ordersService.getOrder(orderId, guestId),
    enabled: !!orderId && !!guestId,
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600">Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Alert type="error">
          {error instanceof Error && error.message.includes('403')
            ? 'Access denied. This order does not belong to you.'
            : 'Failed to load order details. Please try again.'}
        </Alert>
        <Link to="/guest/orders">
          <Button className="mt-4">Back to Orders</Button>
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <Alert type="error">Order not found.</Alert>
        <Link to="/guest/orders">
          <Button className="mt-4">Back to Orders</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Order #{order.id}</h1>
        <Link to="/guest/orders">
          <Button variant="secondary">Back to Orders</Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Order Date</p>
            <p className="text-lg text-gray-900">{formatDate(order.created_at)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Status</p>
            <div className="mt-1">
              <StatusBadge status={order.status} />
            </div>
          </div>
          {order.customer_name && (
            <div>
              <p className="text-sm font-medium text-gray-600">Customer Name</p>
              <p className="text-lg text-gray-900">{order.customer_name}</p>
            </div>
          )}
        </div>

        <div className="border-t pt-4">
          <h2 className="text-lg font-semibold mb-4">Order Items</h2>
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

        <div className="border-t pt-4 mt-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
            <span className="text-2xl font-bold text-gray-900">
              ${parseFloat(order.total_amount).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

