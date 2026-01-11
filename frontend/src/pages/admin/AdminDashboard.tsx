import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ordersService } from '../../services/ordersService';
import { reportsService } from '../../services/reportsService';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';

interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
}

function computeStatsFromOrders(orders: any[]): DashboardStats {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayOrders = orders.filter((order) => {
    const orderDate = new Date(order.created_at);
    orderDate.setHours(0, 0, 0, 0);
    return orderDate.getTime() === today.getTime();
  });

  const todayRevenue = todayOrders.reduce((sum, order) => {
    return sum + parseFloat(order.total_amount || '0');
  }, 0);

  const pendingOrders = orders.filter(
    (order) => order.status === 'NEW' || order.status === 'IN_PROGRESS'
  ).length;

  return {
    todayOrders: todayOrders.length,
    todayRevenue,
    pendingOrders,
  };
}

export default function AdminDashboard() {
  // Fetch today's orders (from backend endpoint)
  const { data: todayOrdersData, isLoading: todayOrdersLoading } = useQuery({
    queryKey: ['orders', 'today'],
    queryFn: () => ordersService.getTodayOrders(),
  });

  // Fetch today's report for revenue (more accurate)
  const todayStr = new Date().toISOString().split('T')[0];
  const { data: todayReport, isLoading: reportLoading } = useQuery({
    queryKey: ['dailyReport', todayStr],
    queryFn: () => reportsService.getDailyReport(todayStr),
    enabled: !!todayStr,
  });

  // Fetch all orders for pending orders count (using max page_size of 100)
  const { data: allOrdersData, isLoading: allOrdersLoading } = useQuery({
    queryKey: ['orders', 'all'],
    queryFn: () => ordersService.listOrders({ page: 1, page_size: 100 }),
  });

  const isLoading = todayOrdersLoading || reportLoading || allOrdersLoading;

  // Compute stats
  let stats: DashboardStats = {
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
  };

  if (todayOrdersData) {
    stats.todayOrders = todayOrdersData.length;
    stats.todayRevenue = todayOrdersData.reduce((sum, order) => {
      return sum + parseFloat(order.total_amount || '0');
    }, 0);
  }

  if (allOrdersData) {
    stats.pendingOrders = allOrdersData.items.filter(
      (order) => order.status === 'NEW' || order.status === 'IN_PROGRESS'
    ).length;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your coffee shop operations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-blue-500">
          <div>
            <p className="text-sm font-medium text-gray-600">Today's Orders</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {isLoading ? '...' : stats.todayOrders}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-500">
          <div>
            <p className="text-sm font-medium text-gray-600">Today's Revenue</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {isLoading ? '...' : `$${stats.todayRevenue.toFixed(2)}`}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-yellow-500">
          <div>
            <p className="text-sm font-medium text-gray-600">Pending Orders</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {isLoading ? '...' : stats.pendingOrders}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/admin/menu">
            <Button variant="primary" className="w-full">
              Create Menu Item
            </Button>
          </Link>
          <Link to="/admin/orders">
            <Button variant="secondary" className="w-full">
              View All Orders
            </Button>
          </Link>
          <Link to="/admin/reports">
            <Button variant="secondary" className="w-full">
              View Reports
            </Button>
          </Link>
        </div>
      </div>

      {/* Recent Activity Section - Today's Orders */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Today's Orders</h2>
        {isLoading ? (
          <p className="text-gray-600">Loading...</p>
        ) : todayOrdersData && todayOrdersData.length > 0 ? (
          <div className="space-y-3">
            {todayOrdersData.slice(0, 5).map((order) => (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
                className="block"
              >
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div>
                    <p className="font-medium text-gray-900">Order #{order.id}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleString()}
                      {order.customer_name && ` • ${order.customer_name}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </p>
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full ${
                        order.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'CANCELED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {todayOrdersData.length > 5 && (
              <Link to="/admin/orders">
                <Button variant="secondary" className="w-full mt-4">
                  View All Orders
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <p className="text-gray-600">No orders yet today</p>
        )}
      </div>
    </div>
  );
}
