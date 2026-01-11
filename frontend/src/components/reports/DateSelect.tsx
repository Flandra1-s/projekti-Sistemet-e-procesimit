import Input from '../ui/Input';

interface DateSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
}

export default function DateSelect({
  label,
  value,
  onChange,
  error,
  required = false,
}: DateSelectProps) {
  return (
    <Input
      label={label}
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
      required={required}
    />
  );
}

