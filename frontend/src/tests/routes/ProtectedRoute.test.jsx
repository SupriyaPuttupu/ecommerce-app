import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { AccessDeniedPage } from '../../pages/AccessDeniedPage.jsx';
import { ProtectedRoute } from '../../routes/ProtectedRoute.jsx';

const customerSession = {
  tokenType: 'Bearer',
  accessToken: 'customer-token',
  expiresInSeconds: 3600,
  user: {
    id: 1,
    email: 'customer@example.com',
    username: 'customer',
    role: 'CUSTOMER'
  }
};

const adminSession = {
  ...customerSession,
  accessToken: 'admin-token',
  user: {
    id: 2,
    email: 'admin@example.com',
    username: 'admin',
    role: 'ADMIN'
  }
};

function renderGuardedRoute(initialPath, session) {
  if (session) {
    localStorage.setItem('ecommerce.auth', JSON.stringify(session));
  }

  render(
    <MemoryRouter
      initialEntries={[initialPath]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<h1>Login</h1>} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="/customer" element={<h1>Customer area</h1>} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<h1>Admin area</h1>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    localStorage.clear();
    clearAccessToken();
  });

  it('redirects unauthenticated users to login', () => {
    renderGuardedRoute('/customer');

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });

  it('renders route content for allowed roles', () => {
    renderGuardedRoute('/customer', customerSession);

    expect(screen.getByRole('heading', { name: 'Customer area' })).toBeInTheDocument();
  });

  it('renders admin content for admin users', () => {
    renderGuardedRoute('/admin', adminSession);

    expect(screen.getByRole('heading', { name: 'Admin area' })).toBeInTheDocument();
  });

  it('redirects authenticated users with the wrong role', () => {
    renderGuardedRoute('/customer', adminSession);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText(/requires customer access/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /go to workspace/i })).toHaveAttribute(
      'href',
      '/'
    );
  });
});
