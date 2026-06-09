import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';
import { getRoleHomePath } from '../auth/roleRoutes.js';
import { AuthForm } from '../components/auth/AuthForm.jsx';
import { routes } from '../routes/routeConfig.js';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const session = await register({
      email: values.email,
      username: values.username,
      password: values.password
    });

    navigate(getRoleHomePath(session.user.role), { replace: true });
  }

  return (
    <AuthForm
      mode="register"
      title="Create account"
      submitLabel="Create account"
      onSubmit={handleSubmit}
      footer={<Link to={routes.login}>Log in</Link>}
    />
  );
}
