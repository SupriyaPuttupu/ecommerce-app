import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';

export function LogoutPage() {
  const { logout } = useAuth();

  logout();

  return <Navigate to="/login" replace />;
}
