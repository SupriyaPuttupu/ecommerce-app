import { Link, useLocation } from 'react-router-dom';
import { getRoleHomePath } from '../auth/roleRoutes.js';
import { useAuth } from '../auth/useAuth.js';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function AccessDeniedPage() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const requiredRoles = location.state?.requiredRoles || [];
  const homePath = isAuthenticated && user?.role ? getRoleHomePath(user.role) : '/login';
  const message = requiredRoles.length
    ? `This route requires ${requiredRoles.join(' or ')} access.`
    : 'Your account cannot open this route.';

  return (
    <section className="workspace-panel" aria-labelledby="workspace-title">
      <EmptyState title="Access denied" message={message}>
        <Link className="secondary-action summary-link" to={homePath}>
          Go to workspace
        </Link>
      </EmptyState>
    </section>
  );
}
