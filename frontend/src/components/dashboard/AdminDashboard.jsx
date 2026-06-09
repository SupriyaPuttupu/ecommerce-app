import { Link } from 'react-router-dom';
import { routes } from '../../routes/routeConfig.js';

const adminActions = [
  {
    description: 'Update stock, pricing, images, and availability.',
    label: 'Manage Products',
    to: routes.adminProducts
  },
  {
    description: 'Open the admin order workspace.',
    label: 'View Orders',
    to: routes.adminOrders
  },
  {
    description: 'Start from the product form.',
    label: 'Add Product',
    to: `${routes.adminProducts}#admin-product-form`
  },
  {
    description: 'Review every product currently in the catalog.',
    label: 'Admin product list',
    to: `${routes.adminProducts}#admin-product-list`
  }
];

export function AdminDashboard({ user }) {
  return (
    <section className="dashboard-shell" aria-labelledby="admin-dashboard-title">
      <div className="dashboard-hero dashboard-hero-admin">
        <div>
          <span className="dashboard-eyebrow">Admin workspace</span>
          <h1 id="admin-dashboard-title">Admin Dashboard</h1>
          <p>Welcome back{user?.username ? `, ${user.username}` : ''}. Manage your catalog and review commerce activity from one place.</p>
        </div>
      </div>

      <div className="dashboard-card-grid" aria-label="Admin quick actions">
        {adminActions.map((action) => (
          <Link className="dashboard-card" key={action.label} to={action.to}>
            <span>{action.label}</span>
            <p>{action.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
