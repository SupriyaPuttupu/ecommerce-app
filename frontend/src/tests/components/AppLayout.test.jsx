import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { AppLayout } from '../../components/layout/AppLayout.jsx';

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

function renderLayout(route, session = null) {
  if (session) {
    localStorage.setItem('ecommerce.auth', JSON.stringify(session));
  }

  render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<h1>Dashboard page</h1>} />
            <Route path="/login" element={<h1>Login page</h1>} />
            <Route path="/register" element={<h1>Register page</h1>} />
            <Route path="/products" element={<h1>Products alias</h1>} />
            <Route path="/customer/products" element={<h1>Products page</h1>} />
            <Route path="/customer/cart" element={<h1>Cart page</h1>} />
            <Route path="/customer/orders" element={<h1>Orders page</h1>} />
            <Route path="/admin/products" element={<h1>Admin products page</h1>} />
            <Route path="/admin/categories" element={<h1>Categories page</h1>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('AppLayout navigation', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    clearAccessToken();
  });

  it('highlights customer Products for the /products alias with query params', () => {
    renderLayout('/products?search=phone', customerSession);

    expect(screen.getByRole('link', { name: /^Products$/i })).toHaveClass('active');
  });

  it('keeps the customer catalog, cart, orders, and dashboard links active on their routes', () => {
    renderLayout('/customer/products', customerSession);
    expect(screen.getByRole('link', { name: /^Products$/i })).toHaveClass('active');

    localStorage.clear();
    clearAccessToken();
    cleanup();
    renderLayout('/customer/cart', customerSession);
    expect(screen.getByRole('link', { name: /^Cart$/i })).toHaveClass('active');

    localStorage.clear();
    clearAccessToken();
    cleanup();
    renderLayout('/customer/orders', customerSession);
    expect(screen.getByRole('link', { name: /^Orders$/i })).toHaveClass('active');

    localStorage.clear();
    clearAccessToken();
    cleanup();
    renderLayout('/', customerSession);
    expect(screen.getByRole('link', { name: /^Dashboard$/i })).toHaveClass('active');
  });

  it('keeps public and admin nav active states working', () => {
    renderLayout('/login');
    expect(screen.getByRole('link', { name: /^Login$/i })).toHaveClass('active');

    localStorage.clear();
    clearAccessToken();
    cleanup();
    renderLayout('/admin/products', adminSession);
    expect(screen.getByRole('link', { name: /^Products$/i })).toHaveClass('active');
  });
});
