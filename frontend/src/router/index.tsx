import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import AdminLayout from '../components/layout/AdminLayout';
import RequireAuth from '../components/auth/RequireAuth';
import RequireRole from '../components/auth/RequireRole';
import LoginPage from '../pages/LoginPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import NotFoundPage from '../pages/NotFoundPage';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminMenuPage from '../pages/admin/AdminMenuPage';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import DailyReportsPage from '../pages/reports/DailyReportsPage';
import MonthlyReportsPage from '../pages/reports/MonthlyReportsPage';
import OrderDetailsPage from '../pages/OrderDetailsPage';

// Staff pages
import StaffOrdersPage from '../pages/staff/StaffOrdersPage';
import ClientCreateOrderPage from '../pages/client/ClientCreateOrderPage';

// Guest pages
import GuestMenuPage from '../pages/guest/GuestMenuPage';
import GuestOrderPage from '../pages/guest/GuestOrderPage';
import GuestOrdersPage from '../pages/guest/GuestOrdersPage';
import GuestOrderDetailsPage from '../pages/guest/GuestOrderDetailsPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },
  // Guest routes (no authentication required)
  {
    path: '/guest',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/guest/menu" replace />,
      },
      {
        path: 'menu',
        element: <GuestMenuPage />,
      },
      {
        path: 'order',
        element: <GuestOrderPage />,
      },
      {
        path: 'orders',
        element: <GuestOrdersPage />,
      },
      {
        path: 'orders/:id',
        element: <GuestOrderDetailsPage />,
      },
    ],
  },
  // Redirect /reports/* to /admin/reports/* with role check
  {
    path: '/reports',
    element: (
      <RequireAuth>
        <RequireRole allowedRoles={['ADMIN']} redirectTo="/guest/menu">
          <Navigate to="/admin/reports/daily" replace />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/reports/daily',
    element: (
      <RequireAuth>
        <RequireRole allowedRoles={['ADMIN']} redirectTo="/guest/menu">
          <Navigate to="/admin/reports/daily" replace />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/reports/monthly',
    element: (
      <RequireAuth>
        <RequireRole allowedRoles={['ADMIN']} redirectTo="/guest/menu">
          <Navigate to="/admin/reports/monthly" replace />
        </RequireRole>
      </RequireAuth>
    ),
  },
  // Admin routes with AdminLayout
  {
    path: '/admin',
    element: (
      <RequireAuth>
        <RequireRole allowedRoles={['ADMIN']}>
          <AdminLayout />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <AdminDashboard />,
      },
      {
        path: 'menu',
        element: <AdminMenuPage />,
      },
      {
        path: 'orders',
        element: <AdminOrdersPage />,
      },
      {
        path: 'orders/:id',
        element: <OrderDetailsPage />,
      },
      {
        path: 'reports',
        children: [
          {
            index: true,
            element: <Navigate to="/admin/reports/daily" replace />,
          },
          {
            path: 'daily',
            element: <DailyReportsPage />,
          },
          {
            path: 'monthly',
            element: <MonthlyReportsPage />,
          },
        ],
      },
    ],
  },
  // Staff routes
  {
    path: '/staff',
    element: (
      <RequireAuth>
        <RequireRole allowedRoles={['STAFF']}>
          <AppLayout />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/staff/orders" replace />,
      },
      {
        path: 'orders',
        element: <StaffOrdersPage />,
      },
      {
        path: 'orders/new',
        element: <ClientCreateOrderPage />,
      },
      {
        path: 'orders/:id',
        element: <OrderDetailsPage />,
      },
    ],
  },
  // Default route - redirect based on auth state
  {
    path: '/',
    element: <Navigate to="/guest/menu" replace />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
