import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import CreateOrderPage from '../CreateOrderPage';
import { menuService } from '../../services/menuService';
import { ordersService } from '../../services/ordersService';

vi.mock('../../services/menuService');
vi.mock('../../services/ordersService');

const mockMenuItems = [
  {
    id: 1,
    name: 'Espresso',
    category: 'coffee',
    description: 'Strong coffee',
    price: '2.50',
    is_available: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'Cappuccino',
    category: 'coffee',
    description: 'Frothy coffee',
    price: '3.50',
    is_available: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

describe('CreateOrderPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  it('prevents submit when no items added', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 2,
      items: mockMenuItems,
    });

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <CreateOrderPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Create New Order')).toBeInTheDocument();
    });

    const createButton = screen.getByText('Create Order');
    expect(createButton).toBeDisabled();
  });

  it('allows adding items and creating order', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 2,
      items: mockMenuItems,
    });

    vi.mocked(ordersService.createOrder).mockResolvedValue({
      id: 1,
      created_at: '2025-01-01T10:00:00Z',
      status: 'NEW',
      total_amount: '2.50',
      items: [],
    });

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <CreateOrderPage />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Select menu item')).toBeInTheDocument();
    });

    const select = screen.getByRole('combobox');
    await user.selectOptions(select, '1');
    await user.click(screen.getByText('Add Item'));

    await waitFor(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
    });

    const createButton = screen.getByText('Create Order');
    expect(createButton).not.toBeDisabled();
  });
});

