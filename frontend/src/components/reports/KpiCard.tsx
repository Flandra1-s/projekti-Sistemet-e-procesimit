interface KpiCardProps {
  title: string;
  value: string | number;
  className?: string;
}

export default function KpiCard({ title, value, className = '' }: KpiCardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

