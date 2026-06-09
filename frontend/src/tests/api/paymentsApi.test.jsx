import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import { submitMockPayment } from '../../api/paymentsApi.js';

describe('paymentsApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('submits a successful mock payment with the backend request shape', async () => {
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

    const response = await submitMockPayment({
      failureReason: '',
      orderId: '21',
      successful: true
    });

    expect(response.url).toBe('/api/payments');
    expect(response.method).toBe('post');
    expect(response.body).toEqual({
      orderId: 21,
      successful: true,
      failureReason: ''
    });
  });

  it('trims failure reasons for failed mock payments', async () => {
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

    const response = await submitMockPayment({
      failureReason: ' retry declined ',
      orderId: 21,
      successful: false
    });

    expect(response.body).toEqual({
      orderId: 21,
      successful: false,
      failureReason: 'retry declined'
    });
  });
});
