import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function ReportsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reports</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Daily Reports</h2>
          <p className="text-gray-600 mb-4">
            View daily aggregated metrics including order count, total revenue, and average order value.
          </p>
          <Link to="/admin/reports/daily">
            <Button variant="primary">View Daily Reports</Button>
          </Link>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Monthly Reports</h2>
          <p className="text-gray-600 mb-4">
            View monthly aggregated metrics for a selected month.
          </p>
          <Link to="/admin/reports/monthly">
            <Button variant="primary">View Monthly Reports</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
