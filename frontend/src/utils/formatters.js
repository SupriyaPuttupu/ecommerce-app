export function formatCurrency(value) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    style: 'currency'
  }).format(amount);
}

export function formatStock(count) {
  const quantity = Number(count || 0);

  return quantity === 1 ? '1 in stock' : `${quantity} in stock`;
}

export function formatDateTime(value) {
  if (!value) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}
