import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken } from '../../api/client.js';
import { AuthProvider } from '../../auth/AuthProvider.jsx';
import { AdminCategoriesPage } from '../../pages/AdminCategoriesPage.jsx';
import { AdminProductsPage } from '../../pages/AdminProductsPage.jsx';
import {
  createAdminCategory,
  createAdminProduct,
  deactivateAdminCategory,
  deactivateAdminProduct,
  listAdminCategories,
  listAdminProducts,
  updateAdminProduct
} from '../../api/adminCatalogApi.js';

vi.mock('../../api/adminCatalogApi.js', () => ({
  createAdminCategory: vi.fn(),
  createAdminProduct: vi.fn(),
  deactivateAdminCategory: vi.fn(),
  deactivateAdminProduct: vi.fn(),
  listAdminCategories: vi.fn(),
  listAdminProducts: vi.fn(),
  updateAdminCategory: vi.fn(),
  updateAdminProduct: vi.fn()
}));

const categories = [
  {
    id: 2,
    name: 'Shoes',
    description: 'Footwear',
    active: true,
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-06-01T00:00:00Z'
  }
];

const productsPage = {
  products: [
    {
      id: 7,
      name: 'Trail Shoe',
      description: 'Stable daily trainer',
      categoryId: 2,
      categoryName: 'Shoes',
      price: 79.99,
      stockQuantity: 12,
      imageUrl: 'https://example.com/shoe.jpg',
      active: true,
      createdAt: '2026-06-01T00:00:00Z',
      updatedAt: '2026-06-01T00:00:00Z'
    }
  ],
  page: 0,
  size: 10,
  totalElements: 1,
  totalPages: 1
};

function renderAdmin(route, element) {
  localStorage.setItem('ecommerce.auth', JSON.stringify({
    tokenType: 'Bearer',
    accessToken: 'admin-token',
    expiresInSeconds: 3600,
    user: {
      id: 2,
      email: 'admin@example.com',
      username: 'admin',
      role: 'ADMIN'
    }
  }));

  render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
    >
      <AuthProvider>
        <Routes>
          <Route path="/admin/categories" element={element} />
          <Route path="/admin/products" element={element} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('admin catalog pages', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('creates and deactivates categories', async () => {
    listAdminCategories.mockResolvedValue(categories);
    createAdminCategory.mockResolvedValue({ ...categories[0], id: 3, name: 'Apparel' });
    deactivateAdminCategory.mockResolvedValue(undefined);

    renderAdmin('/admin/categories', <AdminCategoriesPage />);

    expect(await screen.findByRole('heading', { name: /categories/i })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /edit shoes/i })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/^name$/i), 'Apparel');
    await userEvent.type(screen.getByLabelText(/description/i), 'Clothing');
    await userEvent.click(screen.getByRole('button', { name: /create category/i }));

    expect(createAdminCategory).toHaveBeenCalledWith({
      name: 'Apparel',
      description: 'Clothing',
      active: true
    });

    await userEvent.click(screen.getByRole('button', { name: /deactivate shoes/i }));

    await waitFor(() => expect(deactivateAdminCategory).toHaveBeenCalledWith(2));
  });

  it('creates, edits, and deactivates products', async () => {
    listAdminCategories.mockResolvedValue(categories);
    listAdminProducts.mockResolvedValue(productsPage);
    createAdminProduct.mockResolvedValue(productsPage.products[0]);
    updateAdminProduct.mockResolvedValue({ ...productsPage.products[0], name: 'Updated Shoe' });
    deactivateAdminProduct.mockResolvedValue(undefined);

    renderAdmin('/admin/products', <AdminProductsPage />);

    expect(await screen.findByRole('heading', { name: /products/i })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /edit trail shoe/i })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/^name$/i), 'Road Shoe');
    await userEvent.type(screen.getByLabelText(/description/i), 'Fast trainer');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), '2');
    await userEvent.type(screen.getByLabelText(/price/i), '89.99');
    await userEvent.type(screen.getByLabelText(/stock quantity/i), '8');
    await userEvent.type(screen.getByLabelText(/image url/i), 'https://example.com/road.jpg');
    await userEvent.click(screen.getByRole('button', { name: /create product/i }));

    expect(createAdminProduct).toHaveBeenCalledWith({
      name: 'Road Shoe',
      description: 'Fast trainer',
      categoryId: '2',
      price: '89.99',
      stockQuantity: '8',
      imageUrl: 'https://example.com/road.jpg',
      active: true
    });

    await userEvent.click(screen.getByRole('button', { name: /edit trail shoe/i }));
    await userEvent.clear(screen.getByLabelText(/^name$/i));
    await userEvent.type(screen.getByLabelText(/^name$/i), 'Updated Shoe');
    await userEvent.click(screen.getByRole('button', { name: /save product/i }));

    expect(updateAdminProduct).toHaveBeenCalledWith(7, expect.objectContaining({
      name: 'Updated Shoe'
    }));

    await userEvent.click(screen.getByRole('button', { name: /deactivate trail shoe/i }));

    await waitFor(() => expect(deactivateAdminProduct).toHaveBeenCalledWith(7));
  });
});
