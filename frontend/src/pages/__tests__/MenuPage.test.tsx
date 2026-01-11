import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MenuPage from '../MenuPage';
import { menuService } from '../../services/menuService';

vi.mock('../../services/menuService');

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

describe('MenuPage', () => {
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
    vi.mocked(menuService.listMenuItems).mockImplementation(
      () => new Promise(() => {})
    );

    render(
      <QueryClientProvider client={queryClient}>
        <MenuPage />
      </QueryClientProvider>
    );

    expect(screen.getByText('Loading menu items...')).toBeInTheDocument();
  });

  it('renders menu items list after loading', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 2,
      items: mockMenuItems,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MenuPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
      expect(screen.getByText('Cappuccino')).toBeInTheDocument();
    });
  });

  it('filters items by search term', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 2,
      items: mockMenuItems,
    });

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <MenuPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search by name...');
    await user.type(searchInput, 'Espresso');

    await waitFor(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
      expect(screen.queryByText('Cappuccino')).not.toBeInTheDocument();
    });
  });

  it('shows create form modal when create button is clicked', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 0,
      items: [],
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MenuPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      const createButton = screen.getByText('Create Menu Item');
      createButton.click();
    });

    await waitFor(() => {
      expect(screen.getByText('Create Menu Item')).toBeInTheDocument();
    });
  });

  it('shows delete confirmation modal when delete is clicked', async () => {
    vi.mocked(menuService.listMenuItems).mockResolvedValue({
      total: 1,
      items: [mockMenuItems[0]],
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MenuPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      const deleteButton = screen.getByText('Delete');
      deleteButton.click();
    });

    await waitFor(() => {
      expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
    });
  });
});

