import Select from '../ui/Select';

interface MonthSelectProps {
  label?: string;
  year: number;
  month: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  error?: string;
  required?: boolean;
}

export default function MonthSelect({
  label,
  year,
  month,
  onYearChange,
  onMonthChange,
  error,
  required = false,
}: MonthSelectProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={year ? year.toString() : ''}
          onChange={(e) => {
            const val = e.target.value ? parseInt(e.target.value, 10) : 0;
            onYearChange(val);
          }}
          error={error}
          required={required}
        >
          <option value="">Year</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </Select>
        <Select
          value={month ? month.toString() : ''}
          onChange={(e) => {
            const val = e.target.value ? parseInt(e.target.value, 10) : 0;
            onMonthChange(val);
          }}
          error={error}
          required={required}
        >
          <option value="">Month</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}

