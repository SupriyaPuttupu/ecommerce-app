import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { OrderDetailsPage } from '../../pages/OrderDetailsPage.jsx';
import { PaymentPage } from '../../pages/PaymentPage.jsx';
import { listCustomerOrders } from '../../api/ordersApi.js';
import { submitMockPayment } from '../../api/paymentsApi.js';

vi.mock('../../api/ordersApi.js', () => ({
  listCustomerOrders: vi.fn()
}));

vi.mock('../../api/paymentsApi.js', () => ({
  submitMockPayment: vi.fn()
}));

const pendingOrder = {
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

const paidPayment = {
  id: 41,
  orderId: 21,
  transactionId: 'MOCK-PAID-1',
  paymentStatus: 'PAID',
  orderStatus: 'PAID',
  amount: 159.98,
  failureReason: null,
  createdAt: '2026-06-08T10:40:00Z'
};

const failedPayment = {
  id: 42,
  orderId: 21,
  transactionId: 'MOCK-FAILED-1',
  paymentStatus: 'FAILED',
  orderStatus: 'PENDING_PAYMENT',
  amount: 159.98,
  failureReason: 'Mock card declined',
  createdAt: '2026-06-08T10:45:00Z'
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
          <Route path="/customer/orders/:orderId" element={element} />
          <Route path="/customer/orders/:orderId/payment" element={element} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('payment pages', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('submits a successful mock payment and updates displayed status', async () => {
    listCustomerOrders.mockResolvedValue([pendingOrder]);
    submitMockPayment.mockResolvedValue(paidPayment);

    renderCustomer('/customer/orders/21/payment', <PaymentPage />);

    expect(await screen.findByRole('heading', { name: /payment for order #21/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /submit payment/i }));

    await waitFor(() => {
      expect(submitMockPayment).toHaveBeenCalledWith({
        failureReason: '',
        orderId: '21',
        successful: true
      });
    });
    expect(await screen.findByRole('heading', { name: /payment successful/i })).toBeInTheDocument();
    expect(screen.getByText('MOCK-PAID-1')).toBeInTheDocument();
    expect(screen.getByText(/this order is paid/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /submit payment/i })).not.toBeInTheDocument();
  });

  it('submits a failed mock payment and keeps retry form visible', async () => {
    listCustomerOrders.mockResolvedValue([pendingOrder]);
    submitMockPayment.mockResolvedValue(failedPayment);

    renderCustomer('/customer/orders/21/payment', <PaymentPage />);

    expect(await screen.findByRole('heading', { name: /payment for order #21/i })).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/failure/i));
    await userEvent.type(screen.getByLabelText(/failure reason/i), 'Mock card declined');
    await userEvent.click(screen.getByRole('button', { name: /submit payment/i }));

    await waitFor(() => {
      expect(submitMockPayment).toHaveBeenCalledWith({
        failureReason: 'Mock card declined',
        orderId: '21',
        successful: false
      });
    });
    expect(await screen.findByRole('heading', { name: /payment failed/i })).toBeInTheDocument();
    expect(screen.getByText('MOCK-FAILED-1')).toBeInTheDocument();
    expect(screen.getAllByText(/mock card declined/i)).toHaveLength(2);
    expect(screen.getByRole('button', { name: /submit payment/i })).toBeInTheDocument();
  });

  it('shows backend payment errors clearly', async () => {
    listCustomerOrders.mockResolvedValue([pendingOrder]);
    submitMockPayment.mockRejectedValue({ message: 'Requested quantity exceeds available stock' });

    renderCustomer('/customer/orders/21/payment', <PaymentPage />);

    expect(await screen.findByRole('heading', { name: /payment for order #21/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /submit payment/i }));

    expect(await screen.findByText(/requested quantity exceeds available stock/i)).toBeInTheDocument();
  });

  it('hides payment form when the order is already paid', async () => {
    listCustomerOrders.mockResolvedValue([
      {
        ...pendingOrder,
        paymentStatus: 'PAID',
        status: 'PAID'
      }
    ]);

    renderCustomer('/customer/orders/21/payment', <PaymentPage />);

    expect(await screen.findByText(/this order is paid/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /submit payment/i })).not.toBeInTheDocument();
  });

  it('links unpaid order details to the payment page', async () => {
    listCustomerOrders.mockResolvedValue([pendingOrder]);

    renderCustomer('/customer/orders/21', <OrderDetailsPage />);

    expect(await screen.findByRole('heading', { name: /^order #21$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /pay order/i })).toHaveAttribute(
      'href',
      '/customer/orders/21/payment'
    );
  });
});
