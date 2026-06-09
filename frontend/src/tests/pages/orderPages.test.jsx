import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { CheckoutPage } from '../../pages/CheckoutPage.jsx';
import { OrderConfirmationPage } from '../../pages/OrderConfirmationPage.jsx';
import { OrderDetailsPage } from '../../pages/OrderDetailsPage.jsx';
import { OrderHistoryPage } from '../../pages/OrderHistoryPage.jsx';
import { getCart } from '../../api/cartApi.js';
import {
  cancelOrder,
  createOrderFromCart,
  listCustomerOrders,
  moveOrderItemsBackToCart
} from '../../api/ordersApi.js';

vi.mock('../../api/cartApi.js', () => ({
  getCart: vi.fn()
}));

vi.mock('../../api/ordersApi.js', () => ({
  cancelOrder: vi.fn(),
  createOrderFromCart: vi.fn(),
  listCustomerOrders: vi.fn(),
  moveOrderItemsBackToCart: vi.fn()
}));

const cartWithItem = {
  id: 3,
  customerId: 1,
  items: [
    {
      id: 11,
      productId: 7,
      productName: 'Trail Shoe',
      unitPrice: 79.99,
      quantity: 2,
      lineTotal: 159.98,
      availableStock: 12,
      imageUrl: 'https://example.com/shoe.jpg'
    }
  ],
  totalAmount: 159.98
};

const order = {
  id: 21,
  customerId: 1,
  status: 'PENDING_PAYMENT',
  paymentStatus: 'PENDING',
  totalAmount: 159.98,
  createdAt: '2026-06-08T10:30:00Z',
  items: [
    {
      id: 31,
      productId: 7,
      productName: 'Trail Shoe',
      categoryName: 'Shoes',
      unitPrice: 79.99,
      quantity: 2,
      lineTotal: 159.98,
      imageUrl: 'https://example.com/shoe.jpg'
    }
  ]
};

function renderCustomer(route, element) {
  localStorage.setItem('ecommerce.auth', JSON.stringify({
    tokenType: 'Bearer',
    accessToken: 'customer-token',
    expiresInSeconds: 3600,
    user: {
      id: 1,
      email: 'customer@example.com',
      username: 'customer',
      role: 'CUSTOMER'
    }
  }));

  render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <AuthProvider>
        <Routes>
          <Route path="/customer/checkout" element={element} />
          <Route path="/customer/orders" element={element} />
          <Route path="/customer/orders/:orderId" element={element} />
          <Route path="/customer/orders/:orderId/confirmation" element={<OrderConfirmationPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('order pages', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('creates an order from checkout and renders confirmation', async () => {
    getCart.mockResolvedValue(cartWithItem);
    createOrderFromCart.mockResolvedValue(order);

    renderCustomer('/customer/checkout', <CheckoutPage />);

    expect(await screen.findByRole('heading', { name: /checkout/i })).toBeInTheDocument();
    expect(await screen.findByText(/trail shoe/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /create order/i }));

    await waitFor(() => {
      expect(createOrderFromCart).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByRole('heading', { name: /order #21 created/i })).toBeInTheDocument();
    expect(screen.getByText(/payment is pending/i)).toBeInTheDocument();
  });

  it('shows an empty checkout state when the cart has no items', async () => {
    getCart.mockResolvedValue({
      ...cartWithItem,
      items: [],
      totalAmount: 0
    });

    renderCustomer('/customer/checkout', <CheckoutPage />);

    expect(await screen.findByRole('heading', { name: /your cart is empty/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /create order/i })).not.toBeInTheDocument();
  });

  it('lists customer order history and links to order details', async () => {
    listCustomerOrders.mockResolvedValue([order]);

    renderCustomer('/customer/orders', <OrderHistoryPage />);

    expect(await screen.findByRole('heading', { name: /orders/i })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /order #21/i })).toBeInTheDocument();
    expect(screen.getByText('$159.98')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute('href', '/customer/orders/21');
  });

  it('renders order details from the customer order list', async () => {
    listCustomerOrders.mockResolvedValue([order]);

    renderCustomer('/customer/orders/21', <OrderDetailsPage />);

    expect(await screen.findByRole('heading', { name: /^order #21$/i })).toBeInTheDocument();
    expect(await screen.findByText(/saved item snapshots/i)).toBeInTheDocument();
    expect(screen.getByText(/trail shoe/i)).toBeInTheDocument();
    expect(screen.getAllByText('$159.98')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /cancel order/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /move back to cart/i })).toBeInTheDocument();
  });

  it('cancels pending orders from order details', async () => {
    listCustomerOrders.mockResolvedValue([order]);
    cancelOrder.mockResolvedValue({
      ...order,
      status: 'CANCELED'
    });

    renderCustomer('/customer/orders/21', <OrderDetailsPage />);

    expect(await screen.findByRole('heading', { name: /^order #21$/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /cancel order/i }));

    await waitFor(() => expect(cancelOrder).toHaveBeenCalledWith(21));
    expect(await screen.findByText(/order canceled/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel order/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /move back to cart/i })).not.toBeInTheDocument();
  });

  it('moves pending order items back to cart and refreshes order and cart state', async () => {
    listCustomerOrders
      .mockResolvedValueOnce([order])
      .mockResolvedValueOnce([{ ...order, status: 'CANCELED' }]);
    moveOrderItemsBackToCart.mockResolvedValue(cartWithItem);
    getCart.mockResolvedValue(cartWithItem);

    renderCustomer('/customer/orders/21', <OrderDetailsPage />);

    expect(await screen.findByRole('heading', { name: /^order #21$/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /move back to cart/i }));

    await waitFor(() => expect(moveOrderItemsBackToCart).toHaveBeenCalledWith(21));
    expect(getCart).toHaveBeenCalledTimes(1);
    expect(listCustomerOrders).toHaveBeenCalledTimes(2);
    expect(await screen.findByText(/order items moved back to cart/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /move back to cart/i })).not.toBeInTheDocument();
  });

  it('hides pending order actions for paid orders', async () => {
    listCustomerOrders.mockResolvedValue([{ ...order, status: 'PAID', paymentStatus: 'PAID' }]);

    renderCustomer('/customer/orders/21', <OrderDetailsPage />);

    expect(await screen.findByRole('heading', { name: /^order #21$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel order/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /move back to cart/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /pay order/i })).not.toBeInTheDocument();
  });

  it('loads order confirmation directly from order history fallback', async () => {
    listCustomerOrders.mockResolvedValue([order]);

    renderCustomer('/customer/orders/21/confirmation', <OrderConfirmationPage />);

    expect(await screen.findByRole('heading', { name: /order #21 created/i })).toBeInTheDocument();
    expect(listCustomerOrders).toHaveBeenCalledTimes(1);
  });

  it('shows API errors clearly on checkout', async () => {
    getCart.mockResolvedValue(cartWithItem);
    createOrderFromCart.mockRejectedValue({ message: 'Requested quantity exceeds available stock' });

    renderCustomer('/customer/checkout', <CheckoutPage />);

    expect(await screen.findByRole('heading', { name: /checkout/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /create order/i }));

    expect(await screen.findByText(/requested quantity exceeds available stock/i)).toBeInTheDocument();
  });
});
