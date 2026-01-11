import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
        <p className="text-xl text-gray-600 mb-6">Access Denied</p>
        <p className="text-gray-500 mb-8">
          You don't have permission to access this page.
        </p>
        <Button variant="primary" onClick={() => navigate('/login')}>
          Go to Login
        </Button>
      </div>
    </div>
  );
}

