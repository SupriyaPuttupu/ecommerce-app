import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listCustomerOrders } from '../api/ordersApi.js';
import { submitMockPayment } from '../api/paymentsApi.js';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { OrderItemsTable } from '../components/orders/OrderItemsTable.jsx';
import { OrderSummaryPanel } from '../components/orders/OrderSummaryPanel.jsx';
import { PaymentResult } from '../components/orders/PaymentResult.jsx';

function applyPaymentToOrder(order, payment) {
  if (!order || !payment) {
    return order;
  }

  return {
    ...order,
    paymentStatus: payment.paymentStatus,
    status: payment.orderStatus
  };
}

export function PaymentPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [outcome, setOutcome] = useState('success');
  const [failureReason, setFailureReason] = useState('');
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrder() {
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
          setError(requestError.message || 'Payment page could not be loaded');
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

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await submitMockPayment({
        failureReason,
        orderId,
        successful: outcome === 'success'
      });
      setPayment(response);
      setOrder((currentOrder) => applyPaymentToOrder(currentOrder, response));
    } catch (requestError) {
      setError(requestError.message || 'Payment could not be submitted');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading payment" />;
  }

  if (error && !order) {
    return <Alert tone="error">{error}</Alert>;
  }

  if (!order) {
    return <Alert tone="error">Order not found</Alert>;
  }

  const orderPaid = order.paymentStatus === 'PAID';

  return (
    <section className="page-stack" aria-labelledby="payment-title">
      <div className="page-header">
        <div>
          <h1 id="payment-title">Payment for order #{order.id}</h1>
          <p>Submit a mock payment outcome for this order</p>
        </div>
        <Link className="secondary-action page-header-action" to={`/customer/orders/${order.id}`}>
          Back to order
        </Link>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="cart-layout">
        <section className="content-panel" aria-label="Payment form">
          <OrderItemsTable items={order.items} />
          <PaymentResult payment={payment} />
          {orderPaid ? (
            <Alert tone="success">This order is paid.</Alert>
          ) : (
            <form className="payment-form" onSubmit={handleSubmit}>
              <fieldset>
                <legend>Mock outcome</legend>
                <label>
                  <input
                    checked={outcome === 'success'}
                    name="paymentOutcome"
                    type="radio"
                    value="success"
                    onChange={() => setOutcome('success')}
                  />
                  Success
                </label>
                <label>
                  <input
                    checked={outcome === 'failure'}
                    name="paymentOutcome"
                    type="radio"
                    value="failure"
                    onChange={() => setOutcome('failure')}
                  />
                  Failure
                </label>
              </fieldset>
              {outcome === 'failure' ? (
                <div className="form-field">
                  <label htmlFor="failureReason">Failure reason</label>
                  <textarea
                    id="failureReason"
                    maxLength="500"
                    rows="4"
                    value={failureReason}
                    onChange={(event) => setFailureReason(event.target.value)}
                  />
                </div>
              ) : null}
              <button className="primary-action compact-action" disabled={submitting} type="submit">
                {submitting ? 'Submitting payment' : 'Submit payment'}
              </button>
            </form>
          )}
        </section>
        <OrderSummaryPanel order={order} showActions={false} />
      </div>
    </section>
  );
}
