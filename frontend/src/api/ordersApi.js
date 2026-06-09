import { apiClient } from './client.js';

export function createOrderFromCart() {
  return apiClient.post('/api/orders');
}

export function listCustomerOrders() {
  return apiClient.get('/api/orders');
}

export function cancelOrder(orderId) {
  return apiClient.post(`/api/orders/${orderId}/cancel`);
}

export function moveOrderItemsBackToCart(orderId) {
  return apiClient.post(`/api/orders/${orderId}/move-back-to-cart`);
}
