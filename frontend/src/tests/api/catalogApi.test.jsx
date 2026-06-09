import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import {
  getCatalogProduct,
  listCatalogCategories,
  listCatalogProducts
} from '../../api/catalogApi.js';

describe('catalogApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('loads catalog products with search, filters, and pagination params', async () => {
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

    const response = await listCatalogProducts({
      search: ' shoes ',
      categoryId: '2',
      minPrice: '10',
      maxPrice: '90',
      page: 1,
      size: 6
    });

    expect(response.url).toBe('/api/catalog/products');
    expect(response.params).toEqual({
      search: 'shoes',
      categoryId: 2,
      minPrice: '10',
      maxPrice: '90',
      page: 1,
      size: 6
    });
  });

  it('loads product details by id', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await getCatalogProduct(8);

    expect(response.url).toBe('/api/catalog/products/8');
  });

  it('loads active catalog categories', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await listCatalogCategories();

    expect(response.url).toBe('/api/catalog/categories');
  });
});
