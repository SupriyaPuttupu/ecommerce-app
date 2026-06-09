import { apiClient } from './client.js';

export function register({ email, username, password }) {
  return apiClient.post('/api/auth/register', {
    email: email.trim(),
    username: username?.trim() || null,
    password
  });
}

export function login({ identifier, password }) {
  return apiClient.post('/api/auth/login', {
    identifier: identifier.trim(),
    password
  });
}
