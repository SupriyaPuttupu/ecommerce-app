import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../../api/client.js';
import { login, register } from '../../api/authApi.js';

describe('authApi', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('posts registration data to the backend auth endpoint', async () => {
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

    const response = await register({
      email: 'customer@example.com',
      username: 'customer',
      password: 'password123'
    });

    expect(response.url).toBe('/api/auth/register');
    expect(response.method).toBe('post');
    expect(response.body).toEqual({
      email: 'customer@example.com',
      username: 'customer',
      password: 'password123'
    });
  });

  it('posts login identifier and password exactly as the backend expects', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        url: config.url,
        body: JSON.parse(config.data)
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    const response = await login({
      identifier: 'customer@example.com',
      password: 'password123'
    });

    expect(response.url).toBe('/api/auth/login');
    expect(response.body).toEqual({
      identifier: 'customer@example.com',
      password: 'password123'
    });
  });
});
