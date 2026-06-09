import { apiClient } from './client.js';

export function submitMockPayment({ failureReason = '', orderId, successful }) {
  return apiClient.post('/api/payments', {
    orderId: Number(orderId),
    successful: Boolean(successful),
    failureReason: failureReason.trim()
  });
}
