import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import OrdersPage from '../OrdersPage';
import { ordersService } from '../../services/ordersService';

vi.mock('../../services/ordersService');

const mockOrders = [
  {
    id: 1,
    created_at: '2025-01-01T10:00:00Z',
    status: 'NEW' as const,
    total_amount: '10.50',
  },
  {
    id: 2,
    created_at: '2025-01-02T11:00:00Z',
    status: 'IN_PROGRESS' as const,
    total_amount: '25.00',
  },
];

describe('OrdersPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  it('renders loading state initially', () => {
    vi.mocked(ordersService.listOrders).mockImplementation(
      () => new Promise(() => {})
    );

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrdersPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    expect(screen.getByText('Loading orders...')).toBeInTheDocument();
  });

  it('renders orders list after loading', async () => {
    vi.mocked(ordersService.listOrders).mockResolvedValue({
      total: 2,
      items: mockOrders,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrdersPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('#1')).toBeInTheDocument();
      expect(screen.getByText('#2')).toBeInTheDocument();
    });
  });
});

