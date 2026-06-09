import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrderFromCart } from '../api/ordersApi.js';
import { getCart } from '../api/cartApi.js';
import { CartSummary } from '../components/cart/CartSummary.jsx';
import { CheckoutSummary } from '../components/cart/CheckoutSummary.jsx';
import { Alert } from '../components/feedback/Alert.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';

function getItemCount(cart) {
  return (cart?.items || []).reduce((total, item) => total + Number(item.quantity || 0), 0);
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getCart();
      setCart(response);
    } catch (requestError) {
      setError(requestError.message || 'Checkout could not be loaded');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const itemCount = useMemo(() => getItemCount(cart), [cart]);

  async function handleCreateOrder() {
    setCreating(true);
    setError('');

    try {
      const order = await createOrderFromCart();
      navigate(`/customer/orders/${order.id}/confirmation`, {
        state: { order }
      });
    } catch (requestError) {
      setError(requestError.message || 'Order could not be created');
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading checkout" />;
  }

  return (
    <section className="page-stack" aria-labelledby="checkout-title">
      <div className="page-header">
        <div>
          <h1 id="checkout-title">Checkout</h1>
          <p>Review your cart before creating the order</p>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {!cart?.items?.length ? (
        <section className="workspace-panel" aria-label="Empty checkout">
          <EmptyState
            title="Your cart is empty"
            message="Add products before creating an order."
          />
          <Link className="secondary-action summary-link" to="/customer/products">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="content-panel" aria-label="Checkout items">
            <CheckoutSummary cart={cart} />
          </section>
          <CartSummary
            itemCount={itemCount}
            showCheckout={false}
            totalAmount={cart.totalAmount}
          >
            <button
              className="primary-action"
              disabled={creating}
              type="button"
              onClick={handleCreateOrder}
            >
              {creating ? 'Creating order' : 'Create order'}
            </button>
            <Link className="secondary-action summary-link" to="/customer/cart">
              Back to cart
            </Link>
          </CartSummary>
        </div>
      )}
    </section>
  );
}
