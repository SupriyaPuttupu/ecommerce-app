import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthForm } from '../components/auth/AuthForm.jsx';
import { useAuth } from '../auth/useAuth.js';
import { getRoleHomePath } from '../auth/roleRoutes.js';
import { routes } from '../routes/routeConfig.js';

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const session = await login({
      identifier: values.identifier,
      password: values.password
    });

    const requestedPath = location.state?.from?.pathname;
    navigate(requestedPath || getRoleHomePath(session.user.role), { replace: true });
  }

  return (
    <AuthForm
      mode="login"
      title="Log in"
      submitLabel="Log in"
      onSubmit={handleSubmit}
      footer={<Link to={routes.register}>Create account</Link>}
    />
  );
}
