import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken, getAccessToken } from '../../api/client.js';
import { AuthProvider, useAuth } from '../../auth/AuthProvider.jsx';

const authResponse = {
  tokenType: 'Bearer',
  accessToken: 'jwt-token',
  expiresInSeconds: 3600,
  user: {
    id: 1,
    email: 'customer@example.com',
    username: 'customer',
    role: 'CUSTOMER'
  }
};

function AuthHarness({ loginHandler = vi.fn().mockResolvedValue(authResponse) }) {
  function Inner() {
    const { isAuthenticated, login, logout, user } = useAuth();

    return (
      <div>
        <span>{isAuthenticated ? user.email : 'signed out'}</span>
        <button type="button" onClick={() => login({ identifier: 'customer@example.com', password: 'password123' }, loginHandler)}>
          Login
        </button>
        <button type="button" onClick={logout}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <AuthProvider>
      <Inner />
    </AuthProvider>
  );
}

describe('AuthProvider', () => {
  afterEach(() => {
    localStorage.clear();
    clearAccessToken();
  });

  it('stores token and user after login', async () => {
    render(<AuthHarness />);

    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => expect(screen.getByText('customer@example.com')).toBeInTheDocument());
    expect(getAccessToken()).toBe('jwt-token');
    expect(JSON.parse(localStorage.getItem('ecommerce.auth'))).toEqual(authResponse);
  });

  it('hydrates stored user details on startup and clears them on logout', async () => {
    localStorage.setItem('ecommerce.auth', JSON.stringify(authResponse));

    render(<AuthHarness />);

    expect(screen.getByText('customer@example.com')).toBeInTheDocument();
    expect(getAccessToken()).toBe('jwt-token');

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(screen.getByText('signed out')).toBeInTheDocument();
    expect(localStorage.getItem('ecommerce.auth')).toBeNull();
    expect(getAccessToken()).toBeNull();
  });
});
