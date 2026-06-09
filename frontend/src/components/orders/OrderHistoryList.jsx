import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { OrderStatusPills } from './OrderStatusPills.jsx';

export function OrderHistoryList({ orders }) {
  if (!orders.length) {
    return (
      <div className="empty-list" role="status">
        No orders found
      </div>
    );
  }

  return (
    <div className="order-list">
      {orders.map((order) => (
        <article className="order-card" key={order.id}>
          <div>
            <h2>Order #{order.id}</h2>
            <p>{formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusPills order={order} />
          <dl className="compact-metrics">
            <div>
              <dt>Items</dt>
              <dd>{order.items.length}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatCurrency(order.totalAmount)}</dd>
            </div>
          </dl>
          <Link className="secondary-action summary-link" to={`/customer/orders/${order.id}`}>
            View details
          </Link>
        </article>
      ))}
    </div>
  );
}
