import { apiClient } from './client.js';

function toPositiveInteger(value, fallback = 1) {
  const quantity = Number(value);

  if (!Number.isFinite(quantity) || quantity < 1) {
    return fallback;
  }

  return Math.trunc(quantity);
}

export function getCart() {
  return apiClient.get('/api/cart');
}

export function addCartItem({ productId, quantity }) {
  return apiClient.post('/api/cart/items', {
    productId: Number(productId),
    quantity: toPositiveInteger(quantity)
  });
}

export function updateCartItem(itemId, quantity) {
  return apiClient.put(`/api/cart/items/${itemId}`, {
    quantity: toPositiveInteger(quantity)
  });
}

export function removeCartItem(itemId) {
  return apiClient.delete(`/api/cart/items/${itemId}`);
}
