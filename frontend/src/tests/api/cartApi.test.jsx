import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem
} from '../../api/cartApi.js';

describe('cartApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('loads the current customer cart', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        method: config.method,
        url: config.url
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await getCart();

    expect(response.url).toBe('/api/cart');
    expect(response.method).toBe('get');
  });

  it('adds a product to cart with the backend request shape', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        body: JSON.parse(config.data),
        method: config.method,
        url: config.url
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await addCartItem({
      productId: '7',
      quantity: '2'
    });

    expect(response.url).toBe('/api/cart/items');
    expect(response.method).toBe('post');
    expect(response.body).toEqual({
      productId: 7,
      quantity: 2
    });
  });

  it('updates and removes cart items by item id', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        body: config.data ? JSON.parse(config.data) : null,
        method: config.method,
        url: config.url
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const updateResponse = await updateCartItem(11, '3');
    const removeResponse = await removeCartItem(11);

    expect(updateResponse.url).toBe('/api/cart/items/11');
    expect(updateResponse.method).toBe('put');
    expect(updateResponse.body).toEqual({ quantity: 3 });
    expect(removeResponse.url).toBe('/api/cart/items/11');
    expect(removeResponse.method).toBe('delete');
  });
});
