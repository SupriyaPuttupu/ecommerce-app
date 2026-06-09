import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { listCustomerOrders } from '../api/ordersApi.js';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { OrderItemsTable } from '../components/orders/OrderItemsTable.jsx';
import { OrderSummaryPanel } from '../components/orders/OrderSummaryPanel.jsx';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      if (order) {
        return;
      }

      setLoading(true);
      setError('');

      try {
        const orders = await listCustomerOrders();
        const matchedOrder = orders.find((candidate) => String(candidate.id) === String(orderId));

        if (active) {
          setOrder(matchedOrder || null);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Order confirmation could not be loaded');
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
  }, [order, orderId]);

  if (loading) {
    return <LoadingState label="Loading order confirmation" />;
  }

  if (error) {
    return <Alert tone="error">{error}</Alert>;
  }

  if (!order) {
    return <Alert tone="error">Order not found</Alert>;
  }

  return (
    <section className="page-stack" aria-labelledby="confirmation-title">
      <div className="page-header">
        <div>
          <h1 id="confirmation-title">Order #{order.id} created</h1>
          <p>Payment is pending. You can review this order from your order history.</p>
        </div>
        <Link className="secondary-action page-header-action" to="/customer/orders">
          Order history
        </Link>
      </div>
      <div className="cart-layout">
        <section className="content-panel" aria-label="Confirmed order items">
          <OrderItemsTable items={order.items} />
        </section>
        <OrderSummaryPanel order={order} />
      </div>
    </section>
  );
}
