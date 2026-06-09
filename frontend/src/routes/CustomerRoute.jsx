import { ProtectedRoute } from './ProtectedRoute.jsx';

export function CustomerRoute() {
  return <ProtectedRoute allowedRoles={['CUSTOMER']} />;
}
