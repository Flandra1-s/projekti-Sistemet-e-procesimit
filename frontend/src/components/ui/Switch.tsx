import { InputHTMLAttributes } from 'react';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
}

export default function Switch({ label, description, className = '', id, ...props }: SwitchProps) {
  const switchId = id || `switch-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={`flex items-center ${className}`}>
      <label htmlFor={switchId} className="flex items-center cursor-pointer">
        <div className="relative">
          <input
            type="checkbox"
            id={switchId}
            className="sr-only"
            {...props}
          />
          <div
            className={`block w-14 h-8 rounded-full transition-colors ${
              props.checked ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          />
          <div
            className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
              props.checked ? 'transform translate-x-6' : ''
            }`}
          />
        </div>
        {(label || description) && (
          <div className="ml-3">
            {label && (
              <span className="text-sm font-medium text-gray-900">{label}</span>
            )}
            {description && (
              <p className="text-xs text-gray-500">{description}</p>
            )}
          </div>
        )}
      </label>
    </div>
  );
}

