import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { LoginPage } from '../../pages/LoginPage.jsx';
import { RegisterPage } from '../../pages/RegisterPage.jsx';

const customerResponse = {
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

const adminResponse = {
  ...customerResponse,
  accessToken: 'admin-token',
  user: {
    id: 2,
    email: 'admin@example.com',
    username: 'admin',
    role: 'ADMIN'
  }
};

function renderAuthPage(route, element, apiHandler) {
  render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <AuthProvider authApi={{ login: apiHandler, register: apiHandler }}>
        <Routes>
          <Route path="/login" element={element} />
          <Route path="/register" element={element} />
          <Route path="/" element={<h1>Dashboard area</h1>} />
          <Route path="/customer" element={<h1>Customer area</h1>} />
          <Route path="/customer/cart" element={<h1>Cart area</h1>} />
          <Route path="/admin" element={<h1>Admin area</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('auth pages', () => {
  afterEach(() => {
    localStorage.clear();
    clearAccessToken();
  });

  it('submits login identifier and redirects customer users', async () => {
    const login = vi.fn().mockResolvedValue(customerResponse);
    renderAuthPage('/login', <LoginPage />, login);

    await userEvent.type(screen.getByLabelText(/email or username/i), 'customer@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /dashboard area/i })).toBeInTheDocument());
    expect(login).toHaveBeenCalledWith({
      identifier: 'customer@example.com',
      password: 'password123'
    });
  });

  it('redirects admin users after login', async () => {
    const login = vi.fn().mockResolvedValue(adminResponse);
    renderAuthPage('/login', <LoginPage />, login);

    await userEvent.type(screen.getByLabelText(/email or username/i), 'admin@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /dashboard area/i })).toBeInTheDocument());
  });

  it('returns users to the protected route requested before login', async () => {
    const login = vi.fn().mockResolvedValue(customerResponse);
    renderAuthPage({ pathname: '/login', state: { from: { pathname: '/customer/cart' } } }, <LoginPage />, login);

    await userEvent.type(screen.getByLabelText(/email or username/i), 'customer@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /cart area/i })).toBeInTheDocument());
  });

  it('shows login validation errors before submitting', async () => {
    const login = vi.fn();
    renderAuthPage('/login', <LoginPage />, login);

    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByText(/email or username is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('shows backend errors clearly on login failure', async () => {
    const login = vi.fn().mockRejectedValue({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid credentials',
      details: null
    });
    renderAuthPage('/login', <LoginPage />, login);

    await userEvent.type(screen.getByLabelText(/email or username/i), 'customer@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
  });

  it('submits registration details and stores the returned session', async () => {
    const register = vi.fn().mockResolvedValue(customerResponse);
    renderAuthPage('/register', <RegisterPage />, register);

    await userEvent.type(screen.getByLabelText(/^email$/i), 'customer@example.com');
    await userEvent.type(screen.getByLabelText(/username/i), 'customer');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /dashboard area/i })).toBeInTheDocument());
    expect(register).toHaveBeenCalledWith({
      email: 'customer@example.com',
      username: 'customer',
      password: 'password123'
    });
  });
});
