import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import type { UserRole } from '../../types/auth';
import Alert from '../ui/Alert';

interface RequireRoleProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
  showMessage?: boolean;
}

/**
 * Route guard that requires specific role(s).
 * Redirects to safe page if role doesn't match.
 */
export default function RequireRole({
  children,
  allowedRoles,
  redirectTo,
  showMessage = true,
}: RequireRoleProps) {
  const user = authService.getUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

    if (!allowedRoles.includes(user.role)) {
      // Determine safe redirect based on user role
      const safeRedirect = redirectTo || (user.role === 'ADMIN' ? '/admin/dashboard' : '/orders');
    
    if (showMessage) {
      // Show message briefly then redirect
      setTimeout(() => {
        window.location.href = safeRedirect;
      }, 2000);
      
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <Alert type="error">
            Access denied. You don't have permission to access this page.
            <br />
            Redirecting...
          </Alert>
        </div>
      );
    }
    
    return <Navigate to={safeRedirect} replace />;
  }

  return <>{children}</>;
}

