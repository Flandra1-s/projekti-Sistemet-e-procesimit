import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * Route guard that requires authentication.
 * Redirects to /login if not authenticated.
 */
export default function RequireAuth({ children }: RequireAuthProps) {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getUser();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

