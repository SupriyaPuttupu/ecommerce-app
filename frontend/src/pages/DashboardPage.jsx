import { USER_ROLES } from '../auth/roleRoutes.js';
import { useAuth } from '../auth/useAuth.js';
import { AdminDashboard } from '../components/dashboard/AdminDashboard.jsx';
import { CustomerDashboard } from '../components/dashboard/CustomerDashboard.jsx';
import { PublicLanding } from '../components/dashboard/PublicLanding.jsx';

export function DashboardPage() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <PublicLanding />;
  }

  const role = String(user?.role || '').toUpperCase();

  if (role === USER_ROLES.ADMIN) {
    return <AdminDashboard user={user} />;
  }

  return <CustomerDashboard user={user} />;
}
