import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import MonthSelect from '../../components/reports/MonthSelect';
import KpiCard from '../../components/reports/KpiCard';
import { reportsService } from '../../services/reportsService';
import type { MonthlyReportResponse } from '../../types/reports';

export default function MonthlyReportsPage() {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  const { data, isLoading, error, refetch } = useQuery<MonthlyReportResponse>({
    queryKey: ['monthlyReport', selectedYear, selectedMonth],
    queryFn: () => reportsService.getMonthlyReport(selectedYear, selectedMonth),
    enabled: !!selectedYear && !!selectedMonth,
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    if (!data) return;

    const csvContent = [
      ['Date', 'Order Count', 'Revenue'],
      ...data.daily_breakdown.map((item) => [
        item.date,
        item.order_count.toString(),
        item.revenue.toFixed(2),
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `monthly-report-${selectedYear}-${String(selectedMonth).padStart(2, '0')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="print:p-0">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-2xl font-bold">Monthly Report</h1>
        <div className="flex space-x-2">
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
        <MonthSelect
          label="Select Month"
          year={selectedYear}
          month={selectedMonth}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          required
        />
      </div>

      {error && (
        <div className="mb-4">
          <Alert type="error">
            Failed to load monthly report. Please try again.
          </Alert>
          <Button onClick={() => refetch()} className="mt-2">
            Retry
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
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <KpiCard
              title="Total Orders"
              value={data.total_orders}
            />
            <KpiCard
              title="Total Revenue"
              value={`$${data.total_revenue.toFixed(2)}`}
            />
            <KpiCard
              title="Average Order Value"
              value={`$${data.average_order_value.toFixed(2)}`}
            />
          </div>

          {/* Daily Breakdown Table */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <h2 className="text-xl font-semibold mb-4 p-6 pb-0">
              Daily Breakdown
            </h2>
            <Table headers={['Date', 'Order Count', 'Revenue']}>
              {data.daily_breakdown.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                    No orders found for this month
                  </td>
                </tr>
              ) : (
                data.daily_breakdown.map((item) => (
                  <tr key={item.date}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.order_count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${item.revenue.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
