import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import DateSelect from '../../components/reports/DateSelect';
import KpiCard from '../../components/reports/KpiCard';
import SimpleBarChart from '../../components/reports/SimpleBarChart';
import { reportsService } from '../../services/reportsService';
import type { DailyReportResponse } from '../../types/reports';

export default function DailyReportsPage() {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);

  const { data, isLoading, error, refetch } = useQuery<DailyReportResponse>({
    queryKey: ['dailyReport', selectedDate],
    queryFn: () => reportsService.getDailyReport(selectedDate),
    enabled: !!selectedDate,
    staleTime: 0, // Always consider data stale, allow refetch
    refetchOnWindowFocus: false, // Don't auto-refetch on window focus
    retry: false, // Don't retry automatically to prevent infinite loops when backend is down
    retryOnMount: false, // Don't retry when component remounts
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    if (!data) return;

    const csvContent = [
      ['Period', 'Order Count', 'Total Revenue', 'Average Order Value'],
      [
        data.period,
        data.order_count.toString(),
        data.total_revenue,
        data.average_order_value,
      ],
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daily-report-${data.period}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const maxRevenue = data ? parseFloat(data.total_revenue) * 1.2 : 1000;

  return (
    <div className="print:p-0">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-2xl font-bold">Daily Report</h1>
        <div className="flex space-x-2">
          <Button
            variant="secondary"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button variant="secondary" onClick={handlePrint}>
            Print
          </Button>
          <Button
            variant="secondary"
            onClick={handleExportCsv}
            disabled={!data}
          >
            Export CSV
          </Button>
        </div>
      </div>

      <div className="mb-6 print:hidden">
        <DateSelect
          label="Select Date"
          value={selectedDate}
          onChange={setSelectedDate}
          required
        />
      </div>

      {error && (
        <div className="mb-4">
          <Alert type="error">
            {error instanceof Error && error.message.includes('Backend server is not running')
              ? 'Backend server is not running. Please ensure FastAPI is running on http://localhost:8000'
              : 'Failed to load daily report. Please check your connection and try again.'}
          </Alert>
          <Button onClick={() => refetch()} className="mt-2" disabled={isLoading}>
            {isLoading ? 'Retrying...' : 'Retry'}
          </Button>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-gray-600">Loading report...</p>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <KpiCard
              title="Order Count"
              value={data.order_count}
            />
            <KpiCard
              title="Total Revenue"
              value={`$${parseFloat(data.total_revenue).toFixed(2)}`}
            />
            <KpiCard
              title="Average Order Value"
              value={`$${parseFloat(data.average_order_value).toFixed(2)}`}
            />
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Visual Summary</h2>
            <div className="space-y-4">
              <SimpleBarChart
                value={parseFloat(data.total_revenue)}
                max={maxRevenue}
                label="Total Revenue"
                formatValue={(v) => `$${v.toFixed(2)}`}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <Table headers={['Date', 'Order Count', 'Total Revenue', 'Average Order Value']}>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {data.period}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {data.order_count}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${parseFloat(data.total_revenue).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${parseFloat(data.average_order_value).toFixed(2)}
                </td>
              </tr>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}

