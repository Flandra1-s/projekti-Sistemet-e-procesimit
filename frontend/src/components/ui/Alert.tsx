import { ReactNode } from 'react';

interface AlertProps {
  type?: 'info' | 'success' | 'error';
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}

export default function Alert({ type = 'info', children, onClose, className = '' }: AlertProps) {
  const typeStyles = {
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    success: 'bg-green-50 text-green-800 border-green-200',
    error: 'bg-red-50 text-red-800 border-red-200',
  };

  return (
    <div
      className={`border rounded-md p-4 ${typeStyles[type]} ${
        onClose ? 'flex items-center justify-between' : ''
      } ${className}`}
    >
      <div>{children}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="ml-4 text-current opacity-70 hover:opacity-100"
        >
          ×
        </button>
      )}
    </div>
  );
}

