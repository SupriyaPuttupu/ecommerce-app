import { ProtectedRoute } from './ProtectedRoute.jsx';

export function AdminRoute() {
  return <ProtectedRoute allowedRoles={['ADMIN']} />;
}
