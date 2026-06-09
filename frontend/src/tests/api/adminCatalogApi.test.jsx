import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import {
  createAdminCategory,
  createAdminProduct,
  deactivateAdminProduct,
  listAdminProducts,
  updateAdminCategory
} from '../../api/adminCatalogApi.js';

describe('adminCatalogApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('lists admin products with pagination', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url,
        params: config.params
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await listAdminProducts({ page: 2, size: 10 });

    expect(response.url).toBe('/api/admin/products');
    expect(response.params).toEqual({ page: 2, size: 10 });
  });

  it('posts product form values to the backend request shape', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url,
        method: config.method,
        body: JSON.parse(config.data)
      },
      status: 201,
      statusText: 'Created',
      headers: {},
      config
    });

    const response = await createAdminProduct({
      name: 'Trail Shoe',
      description: 'Stable daily trainer',
      categoryId: '3',
      price: '79.99',
      stockQuantity: '12',
      imageUrl: 'https://example.com/shoe.jpg',
      active: true
    });

    expect(response.url).toBe('/api/admin/products');
    expect(response.method).toBe('post');
    expect(response.body).toEqual({
      name: 'Trail Shoe',
      description: 'Stable daily trainer',
      categoryId: 3,
      price: '79.99',
      stockQuantity: 12,
      imageUrl: 'https://example.com/shoe.jpg',
      active: true
    });
  });

  it('deactivates products with DELETE', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url,
        method: config.method
      },
      status: 204,
      statusText: 'No Content',
      headers: {},
      config
    });

    const response = await deactivateAdminProduct(9);

    expect(response.url).toBe('/api/admin/products/9');
    expect(response.method).toBe('delete');
  });

  it('creates and updates categories with backend category shape', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url,
        method: config.method,
        body: JSON.parse(config.data)
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const createResponse = await createAdminCategory({
      name: 'Shoes',
      description: 'Footwear',
      active: true
    });
    const updateResponse = await updateAdminCategory(4, {
      name: 'Performance Shoes',
      description: 'Running and training',
      active: false
    });

    expect(createResponse.url).toBe('/api/admin/categories');
    expect(createResponse.method).toBe('post');
    expect(createResponse.body).toEqual({
      name: 'Shoes',
      description: 'Footwear',
      active: true
    });
    expect(updateResponse.url).toBe('/api/admin/categories/4');
    expect(updateResponse.method).toBe('put');
    expect(updateResponse.body.active).toBe(false);
  });
});
