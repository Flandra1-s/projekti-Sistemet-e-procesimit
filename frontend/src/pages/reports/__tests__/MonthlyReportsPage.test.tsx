import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MonthlyReportsPage from '../MonthlyReportsPage';
import { reportsService } from '../../../services/reportsService';

vi.mock('../../../services/reportsService');

const mockMonthlyReport = {
  period: '2025-01',
  order_count: 50,
  total_revenue: '750.00',
  average_order_value: '15.00',
};

describe('MonthlyReportsPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'blob:url');
    global.URL.revokeObjectURL = vi.fn();
  });

  it('renders loading state initially', () => {
    vi.mocked(reportsService.getMonthlyReport).mockImplementation(
      () => new Promise(() => {})
    );

    render(
      <QueryClientProvider client={queryClient}>
        <MonthlyReportsPage />
      </QueryClientProvider>
    );

    expect(screen.getByText('Loading report...')).toBeInTheDocument();
  });

  it('triggers fetch when month changes', async () => {
    vi.mocked(reportsService.getMonthlyReport).mockResolvedValue(mockMonthlyReport);

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <MonthlyReportsPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(reportsService.getMonthlyReport).toHaveBeenCalled();
    });

    const monthSelects = screen.getAllByRole('combobox');
    const monthSelect = monthSelects[1];
    await user.selectOptions(monthSelect, '2');

    await waitFor(() => {
      expect(reportsService.getMonthlyReport).toHaveBeenCalledTimes(2);
    });
  });

  it('renders KPI values after loading', async () => {
    vi.mocked(reportsService.getMonthlyReport).mockResolvedValue(mockMonthlyReport);

    render(
      <QueryClientProvider client={queryClient}>
        <MonthlyReportsPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('50')).toBeInTheDocument();
      expect(screen.getByText('$750.00')).toBeInTheDocument();
    });
  });
});

