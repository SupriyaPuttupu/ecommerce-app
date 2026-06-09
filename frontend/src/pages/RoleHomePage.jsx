import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function RoleHomePage({ role }) {
  const title = role === 'ADMIN' ? 'Admin workspace' : 'Customer account';

  return (
    <section className="workspace-panel" aria-labelledby="workspace-title">
      <EmptyState title={title} message="Signed in" />
    </section>
  );
}
