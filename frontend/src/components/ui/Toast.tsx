import { useEffect } from 'react';
import Alert from './Alert';

interface ToastProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ type, message, onClose, duration = 5000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 transition-all duration-300 ease-in-out">
      <Alert type={type} onClose={onClose} className="min-w-[300px] shadow-lg">
        {message}
      </Alert>
    </div>
  );
}

