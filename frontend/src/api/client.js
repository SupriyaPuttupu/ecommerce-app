import axios from 'axios';
import { env } from '../config/env.js';

let accessToken = null;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function setAccessToken(token) {
  accessToken = token || null;

  if (accessToken) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

export function clearAccessToken() {
  setAccessToken(null);
}

export function getAccessToken() {
  return accessToken;
}

export function normalizeApiError(error) {
  if (error.response) {
    const data = error.response.data || {};

    return {
      status: error.response.status,
      code: data.code || 'API_ERROR',
      message: data.message || 'Request failed',
      details: data.details || null
    };
  }

  if (error.request) {
    return {
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server',
      details: null
    };
  }

  return {
    status: 0,
    code: 'REQUEST_ERROR',
    message: error.message || 'Request could not be created',
    details: null
  };
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(normalizeApiError(error))
);
