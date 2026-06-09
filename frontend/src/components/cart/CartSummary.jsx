import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters.js';

export function CartSummary({ children, itemCount, showCheckout = true, totalAmount }) {
  return (
    <aside className="cart-summary" aria-labelledby="cart-summary-title">
      <h2 id="cart-summary-title">Cart summary</h2>
      <dl>
        <div>
          <dt>Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatCurrency(totalAmount)}</dd>
        </div>
      </dl>
      {showCheckout ? (
        <Link className="primary-action summary-link" to="/customer/checkout">
          Checkout
        </Link>
      ) : null}
      {children}
      <Link className="secondary-action summary-link" to="/customer/products">
        Continue shopping
      </Link>
    </aside>
  );
}
