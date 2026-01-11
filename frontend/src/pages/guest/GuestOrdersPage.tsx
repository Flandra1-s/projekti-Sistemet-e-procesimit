import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import StatusBadge from '../../components/orders/StatusBadge';
import { ordersService } from '../../services/ordersService';
import { getOrCreateGuestId } from '../../utils/guestId';

export default function GuestOrdersPage() {
  const guestId = getOrCreateGuestId();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['guestOrders', guestId],
    queryFn: () => ordersService.getGuestOrders(guestId),
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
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
        <p className="text-gray-600">Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    // Log actual error to console for debugging
    console.error('Error loading guest orders:', error);
    return (
      <div>
        <Alert type="error">Failed to load orders. Please try again.</Alert>
        <Button onClick={() => refetch()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Orders</h1>
        <Link to="/guest/menu">
          <Button variant="secondary">Browse Menu</Button>
        </Link>
      </div>

      {!data || data.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <p className="text-gray-600 mb-4">You haven't placed any orders yet.</p>
          <Link to="/guest/menu">
            <Button variant="primary">Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <Table headers={['Order ID', 'Date', 'Status', 'Total', 'Actions']}>
            {data.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(order.created_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${parseFloat(order.total_amount).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    to={`/guest/orders/${order.id}`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}
    </div>
  );
}

