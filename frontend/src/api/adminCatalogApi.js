import { apiClient } from './client.js';

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function normalizeCategoryPayload(values) {
  return {
    name: normalizeText(values.name),
    description: normalizeText(values.description) || '',
    active: Boolean(values.active)
  };
}

function normalizeProductPayload(values) {
  return {
    name: normalizeText(values.name),
    description: normalizeText(values.description),
    categoryId: Number(values.categoryId),
    price: normalizeText(values.price),
    stockQuantity: Number(values.stockQuantity),
    imageUrl: normalizeText(values.imageUrl),
    active: Boolean(values.active)
  };
}

export function listAdminCategories() {
  return apiClient.get('/api/admin/categories');
}

export function createAdminCategory(values) {
  return apiClient.post('/api/admin/categories', normalizeCategoryPayload(values));
}

export function updateAdminCategory(categoryId, values) {
  return apiClient.put(`/api/admin/categories/${categoryId}`, normalizeCategoryPayload(values));
}

export function deactivateAdminCategory(categoryId) {
  return apiClient.delete(`/api/admin/categories/${categoryId}`);
}

export function listAdminProducts({ page = 0, size = 10 } = {}) {
  return apiClient.get('/api/admin/products', {
    params: {
      page,
      size
    }
  });
}

export function createAdminProduct(values) {
  return apiClient.post('/api/admin/products', normalizeProductPayload(values));
}

export function updateAdminProduct(productId, values) {
  return apiClient.put(`/api/admin/products/${productId}`, normalizeProductPayload(values));
}

export function deactivateAdminProduct(productId) {
  return apiClient.delete(`/api/admin/products/${productId}`);
}
