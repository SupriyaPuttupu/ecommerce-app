import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { clearAccessToken } from '../api/client.js';
import App from '../App.jsx';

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

function renderApp(route = '/') {
  render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <App />
    </MemoryRouter>
  );
}

describe('App', () => {
  afterEach(() => {
    localStorage.clear();
    clearAccessToken();
  });

  it('renders the public landing page at the dashboard route', () => {
    renderApp();

    expect(screen.getByRole('link', { name: /ecommerce app home/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute(
      'href',
      '#main-content'
    );
    expect(screen.getByRole('heading', { name: /welcome to the marketplace/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /login/i }).some((link) => link.getAttribute('href') === '/login')).toBe(true);
    expect(screen.getAllByRole('link', { name: /register/i }).some((link) => link.getAttribute('href') === '/register')).toBe(true);
    expect(screen.getByRole('link', { name: /browse products/i })).toHaveAttribute('href', '/products');
  });

  it('renders the customer dashboard for customer sessions', () => {
    localStorage.setItem('ecommerce.auth', JSON.stringify(customerSession));

    renderApp();

    expect(screen.getByRole('heading', { name: /customer dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /search products/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /shop now/i })).toHaveAttribute('href', '/products');
  });

  it('renders the admin dashboard for admin sessions', () => {
    localStorage.setItem('ecommerce.auth', JSON.stringify(adminSession));

    renderApp();

    expect(screen.getByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^manage products/i })).toHaveAttribute('href', '/admin/products');
    expect(screen.getByRole('link', { name: /^view orders/i })).toHaveAttribute('href', '/admin/orders');
  });

  it('renders the not found route inside the shared layout', () => {
    renderApp('/missing');

    expect(screen.getByRole('link', { name: /ecommerce app home/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /not found/i })).toBeInTheDocument();
  });
});
