import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DailyReportsPage from '../DailyReportsPage';
import { reportsService } from '../../../services/reportsService';

vi.mock('../../../services/reportsService');

const mockDailyReport = {
  period: '2025-01-15',
  order_count: 10,
  total_revenue: '150.00',
  average_order_value: '15.00',
};

describe('DailyReportsPage', () => {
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
    vi.mocked(reportsService.getDailyReport).mockImplementation(
      () => new Promise(() => {})
    );

    render(
      <QueryClientProvider client={queryClient}>
        <DailyReportsPage />
      </QueryClientProvider>
    );

    expect(screen.getByText('Loading report...')).toBeInTheDocument();
  });

  it('renders KPI values after loading', async () => {
    vi.mocked(reportsService.getDailyReport).mockResolvedValue(mockDailyReport);

    render(
      <QueryClientProvider client={queryClient}>
        <DailyReportsPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('$150.00')).toBeInTheDocument();
      expect(screen.getByText('$15.00')).toBeInTheDocument();
    });
  });

  it('exports CSV when export button is clicked', async () => {
    vi.mocked(reportsService.getDailyReport).mockResolvedValue(mockDailyReport);
    const createElementSpy = vi.spyOn(document, 'createElement');
    const appendChildSpy = vi.spyOn(document.body, 'appendChild');
    const removeChildSpy = vi.spyOn(document.body, 'removeChild');

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <DailyReportsPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Export CSV')).toBeInTheDocument();
    });

    const exportButton = screen.getByText('Export CSV');
    await user.click(exportButton);

    await waitFor(() => {
      expect(createElementSpy).toHaveBeenCalledWith('a');
    });
  });
});

