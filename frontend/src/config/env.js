const DEFAULT_API_BASE_URL = 'http://localhost:8080';
const DEFAULT_APP_NAME = 'Ecommerce App';

export const env = Object.freeze({
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  appName: import.meta.env.VITE_APP_NAME || DEFAULT_APP_NAME
});
