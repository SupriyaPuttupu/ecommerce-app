import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { CartPage } from '../../pages/CartPage.jsx';
import { CatalogPage } from '../../pages/CatalogPage.jsx';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage.jsx';
import {
  getCatalogProduct,
  listCatalogCategories,
  listCatalogProducts
} from '../../api/catalogApi.js';
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem
} from '../../api/cartApi.js';

vi.mock('../../api/catalogApi.js', () => ({
  DEFAULT_PAGE_SIZE: 6,
  getCatalogProduct: vi.fn(),
  listCatalogCategories: vi.fn(),
  listCatalogProducts: vi.fn()
}));

vi.mock('../../api/cartApi.js', () => ({
  addCartItem: vi.fn(),
  getCart: vi.fn(),
  removeCartItem: vi.fn(),
  updateCartItem: vi.fn()
}));

const product = {
  id: 7,
  name: 'Trail Shoe',
  description: 'Stable daily trainer',
  category: { id: 2, name: 'Shoes', description: 'Footwear' },
  categoryId: 2,
  categoryName: 'Shoes',
  price: 79.99,
  stockQuantity: 12,
  imageUrl: 'https://example.com/shoe.jpg',
  active: true
};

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
          <Route path="/customer/cart" element={element} />
          <Route path="/customer/products" element={element} />
          <Route path="/customer/products/:productId" element={element} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('cart pages', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('adds an item to cart from the product listing', async () => {
    listCatalogCategories.mockResolvedValue([
      { id: 2, name: 'Shoes', description: 'Footwear' }
    ]);
    listCatalogProducts.mockResolvedValue({
      products: [product],
      page: 0,
      size: 6,
      totalElements: 1,
      totalPages: 1
    });
    addCartItem.mockResolvedValue(cartWithItem);

    renderCustomer('/customer/products', <CatalogPage />);

    expect(await screen.findByRole('link', { name: /trail shoe/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    await waitFor(() => {
      expect(addCartItem).toHaveBeenCalledWith({
        productId: 7,
        quantity: 1
      });
    });
    expect(await screen.findByText(/trail shoe added to cart/i)).toBeInTheDocument();
  });

  it('adds an item to cart from product details', async () => {
    getCatalogProduct.mockResolvedValue(product);
    addCartItem.mockResolvedValue(cartWithItem);

    renderCustomer('/customer/products/7', <ProductDetailsPage />);

    expect(await screen.findByRole('heading', { name: /trail shoe/i })).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/^quantity$/i));
    await userEvent.type(screen.getByLabelText(/^quantity$/i), '2');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    await waitFor(() => {
      expect(addCartItem).toHaveBeenCalledWith({
        productId: 7,
        quantity: 2
      });
    });
    expect(await screen.findByText(/trail shoe added to cart/i)).toBeInTheDocument();
  });

  it('shows cart items, recalculates totals, and removes an item', async () => {
    getCart.mockResolvedValue(cartWithItem);
    updateCartItem.mockResolvedValue({
      ...cartWithItem,
      items: [
        {
          ...cartWithItem.items[0],
          quantity: 3,
          lineTotal: 239.97
        }
      ],
      totalAmount: 239.97
    });
    removeCartItem.mockResolvedValue({
      ...cartWithItem,
      items: [],
      totalAmount: 0
    });

    renderCustomer('/customer/cart', <CartPage />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Cart' })).toBeInTheDocument();
    expect(await screen.findAllByText('$159.98')).toHaveLength(2);

    await userEvent.clear(screen.getByLabelText(/quantity for trail shoe/i));
    await userEvent.type(screen.getByLabelText(/quantity for trail shoe/i), '3');
    await userEvent.click(screen.getByRole('button', { name: /update trail shoe/i }));

    await waitFor(() => {
      expect(updateCartItem).toHaveBeenCalledWith(11, 3);
    });
    expect(await screen.findAllByText('$239.97')).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: /remove trail shoe/i }));

    await waitFor(() => {
      expect(removeCartItem).toHaveBeenCalledWith(11);
    });
    expect(await screen.findByRole('heading', { name: /your cart is empty/i })).toBeInTheDocument();
  });

  it('shows loading and API error states for the cart page', async () => {
    getCart.mockRejectedValue({ message: 'Cart unavailable' });

    renderCustomer('/customer/cart', <CartPage />);

    expect(screen.getByText(/loading cart/i)).toBeInTheDocument();
    expect(await screen.findByText(/cart unavailable/i)).toBeInTheDocument();
  });
});
