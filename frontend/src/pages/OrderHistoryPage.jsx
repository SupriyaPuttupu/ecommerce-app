import { useEffect, useState } from 'react';
import { listCustomerOrders } from '../api/ordersApi.js';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { OrderHistoryList } from '../components/orders/OrderHistoryList.jsx';

export function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError('');

      try {
        const response = await listCustomerOrders();

        if (active) {
          setOrders(response);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Orders could not be loaded');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page-stack" aria-labelledby="orders-title">
      <div className="page-header">
        <div>
          <h1 id="orders-title">Orders</h1>
          <p>{orders.length} orders found</p>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {loading ? (
        <LoadingState label="Loading orders" />
      ) : (
        <section className="content-panel" aria-label="Order history">
          <OrderHistoryList orders={orders} />
        </section>
      )}
    </section>
  );
}
