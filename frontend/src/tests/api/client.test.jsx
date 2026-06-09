import { afterEach, describe, expect, it } from 'vitest';
import {
  apiClient,
  clearAccessToken,
  getAccessToken,
  normalizeApiError,
  setAccessToken
} from '../../api/client.js';

describe('apiClient', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    clearAccessToken();
    apiClient.defaults.adapter = originalAdapter;
  });

  it('uses the backend base URL from environment defaults', () => {
    expect(apiClient.defaults.baseURL).toBe('http://localhost:8080');
  });

  it('adds bearer token when one is available', async () => {
    apiClient.defaults.adapter = async (config) => ({
      data: {
        authorization: config.headers.Authorization
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config
    });

    setAccessToken('test-token');

    const response = await apiClient.get('/api/probe');

    expect(getAccessToken()).toBe('test-token');
    expect(response.authorization).toBe('Bearer test-token');
  });

  it('normalizes backend error payloads', () => {
    const error = normalizeApiError({
      response: {
        status: 400,
        data: {
          code: 'VALIDATION_FAILED',
          message: 'Request validation failed',
          details: {
            name: 'Name is required'
          }
        }
      }
    });

    expect(error).toEqual({
      status: 400,
      code: 'VALIDATION_FAILED',
      message: 'Request validation failed',
      details: {
        name: 'Name is required'
      }
    });
  });
});
