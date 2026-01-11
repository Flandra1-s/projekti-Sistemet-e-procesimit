interface SimpleBarChartProps {
  value: number;
  max: number;
  label: string;
  formatValue?: (value: number) => string;
}

export default function SimpleBarChart({
  value,
  max,
  label,
  formatValue = (v) => v.toString(),
}: SimpleBarChartProps) {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  return (
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{formatValue(value)}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className="bg-blue-600 h-4 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

