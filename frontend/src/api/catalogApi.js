import { apiClient } from './client.js';

const DEFAULT_PAGE_SIZE = 6;

function trimValue(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function productParams(filters = {}) {
  const params = {
    page: Number(filters.page || 0),
    size: Number(filters.size || DEFAULT_PAGE_SIZE)
  };
  const search = trimValue(filters.search);
  const minPrice = trimValue(filters.minPrice);
  const maxPrice = trimValue(filters.maxPrice);

  if (search) {
    params.search = search;
  }

  if (filters.categoryId) {
    params.categoryId = Number(filters.categoryId);
  }

  if (minPrice) {
    params.minPrice = minPrice;
  }

  if (maxPrice) {
    params.maxPrice = maxPrice;
  }

  return params;
}

export function listCatalogProducts(filters = {}) {
  return apiClient.get('/api/catalog/products', {
    params: productParams(filters)
  });
}

export function getCatalogProduct(productId) {
  return apiClient.get(`/api/catalog/products/${productId}`);
}

export function listCatalogCategories() {
  return apiClient.get('/api/catalog/categories');
}

export { DEFAULT_PAGE_SIZE };
