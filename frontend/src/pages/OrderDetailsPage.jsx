import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCart } from '../api/cartApi.js';
import {
  cancelOrder,
  listCustomerOrders,
  moveOrderItemsBackToCart
} from '../api/ordersApi.js';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { OrderItemsTable } from '../components/orders/OrderItemsTable.jsx';
import { OrderSummaryPanel } from '../components/orders/OrderSummaryPanel.jsx';

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [action, setAction] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  async function fetchOrder() {
    const orders = await listCustomerOrders();
    return orders.find((candidate) => String(candidate.id) === String(orderId)) || null;
  }

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError('');

      try {
        const matchedOrder = await fetchOrder();

        if (active) {
          setOrder(matchedOrder);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Order could not be loaded');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [orderId]);

  async function refreshOrder() {
    const matchedOrder = await fetchOrder();
    setOrder(matchedOrder);
    return matchedOrder;
  }

  async function handleCancelOrder() {
    setAction('cancel');
    setActionError('');
    setActionMessage('');

    try {
      const updatedOrder = await cancelOrder(order.id);
      setOrder(updatedOrder);
      setActionMessage('Order canceled.');
    } catch (requestError) {
      setActionError(requestError.message || 'Order could not be canceled');
    } finally {
      setAction('');
    }
  }

  async function handleMoveBackToCart() {
    setAction('move');
    setActionError('');
    setActionMessage('');

    try {
      await moveOrderItemsBackToCart(order.id);
      await getCart();
      await refreshOrder();
      setActionMessage('Order items moved back to cart.');
    } catch (requestError) {
      setActionError(requestError.message || 'Order items could not be moved back to cart');
    } finally {
      setAction('');
    }
  }

  if (loading) {
    return <LoadingState label="Loading order" />;
  }

  if (error) {
    return <Alert tone="error">{error}</Alert>;
  }

  if (!order) {
    return <Alert tone="error">Order not found</Alert>;
  }

  const canManagePendingOrder = order.status === 'PENDING_PAYMENT';

  return (
    <section className="page-stack" aria-labelledby="order-title">
      <div className="page-header">
        <div>
          <h1 id="order-title">Order #{order.id}</h1>
          <p>Saved item snapshots and current order status</p>
        </div>
        <Link className="secondary-action page-header-action" to="/customer/orders">
          Back to orders
        </Link>
      </div>
      <div className="cart-layout">
        <section className="content-panel" aria-label="Order details">
          {actionError ? <Alert tone="error">{actionError}</Alert> : null}
          {actionMessage ? <Alert tone="success">{actionMessage}</Alert> : null}
          {canManagePendingOrder ? (
            <div className="button-row" aria-label="Pending order actions">
              <button
                className="secondary-action compact-action"
                disabled={Boolean(action)}
                type="button"
                onClick={handleMoveBackToCart}
              >
                {action === 'move' ? 'Moving items' : 'Move Back To Cart'}
              </button>
              <button
                className="secondary-action compact-action"
                disabled={Boolean(action)}
                type="button"
                onClick={handleCancelOrder}
              >
                {action === 'cancel' ? 'Canceling order' : 'Cancel Order'}
              </button>
            </div>
          ) : null}
          <OrderItemsTable items={order.items} />
        </section>
        <OrderSummaryPanel order={order} />
      </div>
    </section>
  );
}
