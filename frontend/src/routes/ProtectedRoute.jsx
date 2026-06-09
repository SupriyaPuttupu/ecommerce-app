import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';
import { routes } from './routeConfig.js';

export function ProtectedRoute({
  allowedRoles = [],
  deniedPath = routes.accessDenied,
  loginPath = routes.login
}) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user?.role)) {
    return (
      <Navigate
        to={deniedPath}
        replace
        state={{
          from: location,
          requiredRoles: allowedRoles,
          userRole: user?.role || null
        }}
      />
    );
  }

  return <Outlet />;
}
