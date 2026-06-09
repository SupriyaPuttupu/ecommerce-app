import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { OrderStatusPills } from './OrderStatusPills.jsx';

export function OrderSummaryPanel({ order, showActions = true }) {
  const isPayable = order.status === 'PENDING_PAYMENT' && order.paymentStatus !== 'PAID';

  return (
    <aside className="cart-summary" aria-labelledby="order-summary-title">
      <h2 id="order-summary-title">Order summary</h2>
      <OrderStatusPills order={order} />
      <dl>
        <div>
          <dt>Order</dt>
          <dd>#{order.id}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatDateTime(order.createdAt)}</dd>
        </div>
        <div>
          <dt>Items</dt>
          <dd>{order.items.length}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatCurrency(order.totalAmount)}</dd>
        </div>
      </dl>
      {showActions ? (
        <div className="summary-actions">
          {isPayable ? (
            <Link className="primary-action summary-link" to={`/customer/orders/${order.id}/payment`}>
              Pay order
            </Link>
          ) : null}
          <Link className="secondary-action summary-link" to="/customer/orders">
            Order history
          </Link>
          <Link className="secondary-action summary-link" to="/customer/products">
            Continue shopping
          </Link>
        </div>
      ) : null}
    </aside>
  );
}
