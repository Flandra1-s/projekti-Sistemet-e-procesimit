import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import OrderDetailsPage from '../OrderDetailsPage';
import { ordersService } from '../../services/ordersService';

vi.mock('../../services/ordersService');

const mockOrder = {
  id: 1,
  created_at: '2025-01-01T10:00:00Z',
  status: 'NEW' as const,
  total_amount: '10.50',
  items: [
    {
      id: 1,
      menu_item_id: 1,
      name: 'Espresso',
      unit_price: '2.50',
      quantity: 2,
      line_total: '5.00',
    },
    {
      id: 2,
      menu_item_id: 2,
      name: 'Cappuccino',
      unit_price: '5.50',
      quantity: 1,
      line_total: '5.50',
    },
  ],
};

const mockStatusHistory = [
  {
    id: 1,
    old_status: null,
    new_status: 'NEW',
    note: null,
    changed_at: '2025-01-01T10:00:00Z',
  },
];

describe('OrderDetailsPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  it('renders order details with items and totals', async () => {
    vi.mocked(ordersService.getOrder).mockResolvedValue(mockOrder);
    vi.mocked(ordersService.getOrderStatusHistory).mockResolvedValue(mockStatusHistory);

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrderDetailsPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Order #1')).toBeInTheDocument();
      expect(screen.getByText('Espresso')).toBeInTheDocument();
      expect(screen.getByText('Cappuccino')).toBeInTheDocument();
      expect(screen.getByText('$10.50')).toBeInTheDocument();
    });
  });

  it('disables status change button for COMPLETED orders', async () => {
    const completedOrder = { ...mockOrder, status: 'COMPLETED' as const };
    vi.mocked(ordersService.getOrder).mockResolvedValue(completedOrder);
    vi.mocked(ordersService.getOrderStatusHistory).mockResolvedValue(mockStatusHistory);

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrderDetailsPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Order #1')).toBeInTheDocument();
    });

    const statusSelect = screen.queryByLabelText('Change Status');
    expect(statusSelect).not.toBeInTheDocument();
  });
});

