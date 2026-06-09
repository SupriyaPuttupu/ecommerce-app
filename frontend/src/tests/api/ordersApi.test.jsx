import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import {
  cancelOrder,
  createOrderFromCart,
  listCustomerOrders,
  moveOrderItemsBackToCart
} from '../../api/ordersApi.js';

describe('ordersApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('creates an order from the current cart', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        body: config.data || null,
        method: config.method,
        url: config.url
      },
      status: 201,
      statusText: 'Created',
      headers: {},
      config
    });

    const response = await createOrderFromCart();

    expect(response.url).toBe('/api/orders');
    expect(response.method).toBe('post');
    expect(response.body).toBeNull();
  });

  it('lists customer order history', async () => {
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

    const response = await listCustomerOrders();

    expect(response.url).toBe('/api/orders');
    expect(response.method).toBe('get');
  });

  it('cancels a pending order', async () => {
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

    const response = await cancelOrder(21);

    expect(response.url).toBe('/api/orders/21/cancel');
    expect(response.method).toBe('post');
  });

  it('moves pending order items back to cart', async () => {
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

    const response = await moveOrderItemsBackToCart(21);

    expect(response.url).toBe('/api/orders/21/move-back-to-cart');
    expect(response.method).toBe('post');
  });
});
