import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function AdminOrdersPage() {
  return (
    <section className="workspace-panel" aria-labelledby="admin-orders-title">
      <EmptyState
        id="admin-orders-title"
        title="Admin orders"
        message="Order management will appear here when admin order APIs are available."
      />
    </section>
  );
}
