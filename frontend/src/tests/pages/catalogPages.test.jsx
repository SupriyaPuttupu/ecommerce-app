import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { CatalogPage } from '../../pages/CatalogPage.jsx';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage.jsx';
import {
  getCatalogProduct,
  listCatalogCategories,
  listCatalogProducts
} from '../../api/catalogApi.js';

vi.mock('../../api/catalogApi.js', () => ({
  DEFAULT_PAGE_SIZE: 6,
  getCatalogProduct: vi.fn(),
  listCatalogCategories: vi.fn(),
  listCatalogProducts: vi.fn()
}));

const productPage = {
  products: [
    {
      id: 7,
      name: 'Trail Shoe',
      categoryId: 2,
      categoryName: 'Shoes',
      price: 79.99,
      stockQuantity: 12,
      imageUrl: 'https://example.com/shoe.jpg'
    }
  ],
  page: 0,
  size: 6,
  totalElements: 1,
  totalPages: 1
};

function renderCatalog(route, element) {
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
          <Route path="/products" element={element} />
          <Route path="/customer/products" element={element} />
          <Route path="/customer/products/:productId" element={element} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('catalog pages', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('lists products and applies search filters', async () => {
    listCatalogCategories.mockResolvedValue([
      { id: 2, name: 'Shoes', description: 'Footwear' }
    ]);
    listCatalogProducts.mockResolvedValue(productPage);

    renderCatalog('/customer/products', <CatalogPage />);

    expect(await screen.findByRole('heading', { name: /products/i })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /trail shoe/i })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/search/i), 'trail');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), '2');
    await userEvent.type(screen.getByLabelText(/minimum price/i), '50');
    await userEvent.type(screen.getByLabelText(/maximum price/i), '100');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(listCatalogProducts).toHaveBeenLastCalledWith({
        search: 'trail',
        categoryId: '2',
        minPrice: '50',
        maxPrice: '100',
        page: 0,
        size: 6
      });
    });
  });

  it('uses the search query parameter when loading products', async () => {
    listCatalogCategories.mockResolvedValue([
      { id: 2, name: 'Shoes', description: 'Footwear' }
    ]);
    listCatalogProducts.mockResolvedValue(productPage);

    renderCatalog('/products?search=trail', <CatalogPage />);

    expect(await screen.findByRole('heading', { name: /products/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(listCatalogProducts).toHaveBeenLastCalledWith({
        search: 'trail',
        categoryId: '',
        minPrice: '',
        maxPrice: '',
        page: 0,
        size: 6
      });
    });
    expect(screen.getByLabelText(/search/i)).toHaveValue('trail');
  });

  it('renders product details', async () => {
    getCatalogProduct.mockResolvedValue({
      id: 7,
      name: 'Trail Shoe',
      description: 'Stable daily trainer',
      category: { id: 2, name: 'Shoes', description: 'Footwear' },
      price: 79.99,
      stockQuantity: 12,
      imageUrl: 'https://example.com/shoe.jpg',
      active: true
    });

    renderCatalog('/customer/products/7', <ProductDetailsPage />);

    expect(await screen.findByRole('heading', { name: /trail shoe/i })).toBeInTheDocument();
    expect(screen.getByText(/stable daily trainer/i)).toBeInTheDocument();
    expect(screen.getByText(/12 in stock/i)).toBeInTheDocument();
    expect(getCatalogProduct).toHaveBeenCalledWith('7');
  });
});
