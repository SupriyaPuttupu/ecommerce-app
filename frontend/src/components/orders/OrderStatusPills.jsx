function getStatusLabel(value) {
  return String(value || 'UNKNOWN').replaceAll('_', ' ');
}

function getPaymentTone(value) {
  if (value === 'PAID') {
    return 'active';
  }

  if (value === 'FAILED') {
    return 'inactive';
  }

  return 'pending';
}

export function OrderStatusPills({ order }) {
  return (
    <div className="status-row" aria-label="Order status">
      <span className="status-pill neutral">{getStatusLabel(order.status)}</span>
      <span className={`status-pill ${getPaymentTone(order.paymentStatus)}`}>
        {getStatusLabel(order.paymentStatus)}
      </span>
    </div>
  );
}
