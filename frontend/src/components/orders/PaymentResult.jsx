import { formatCurrency, formatDateTime } from '../../utils/formatters.js';

function resultTitle(payment) {
  if (!payment) {
    return '';
  }

  return payment.paymentStatus === 'PAID' ? 'Payment successful' : 'Payment failed';
}

export function PaymentResult({ payment }) {
  if (!payment) {
    return null;
  }

  const tone = payment.paymentStatus === 'PAID' ? 'success' : 'error';

  return (
    <section className={`payment-result payment-result-${tone}`} aria-labelledby="payment-result-title">
      <h2 id="payment-result-title">{resultTitle(payment)}</h2>
      <dl>
        <div>
          <dt>Transaction</dt>
          <dd>{payment.transactionId}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatCurrency(payment.amount)}</dd>
        </div>
        <div>
          <dt>Payment status</dt>
          <dd>{payment.paymentStatus}</dd>
        </div>
        <div>
          <dt>Order status</dt>
          <dd>{payment.orderStatus}</dd>
        </div>
        <div>
          <dt>Submitted</dt>
          <dd>{formatDateTime(payment.createdAt)}</dd>
        </div>
        {payment.failureReason ? (
          <div>
            <dt>Failure reason</dt>
            <dd>{payment.failureReason}</dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}
