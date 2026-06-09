import { Link } from 'react-router-dom';
import { routes } from '../../routes/routeConfig.js';

export function PublicLanding() {
  return (
    <section className="dashboard-shell" aria-labelledby="public-landing-title">
      <div className="dashboard-hero public-hero">
        <div>
          <span className="dashboard-eyebrow">Online store</span>
          <h1 id="public-landing-title">Welcome to the marketplace</h1>
          <p>Browse curated products, create an account, and checkout with a clean shopping flow.</p>
        </div>
        <div className="dashboard-actions">
          <Link className="primary-action compact-action" to={routes.login}>
            Login
          </Link>
          <Link className="secondary-action" to={routes.register}>
            Register
          </Link>
          <Link className="secondary-action" to={routes.products}>
            Browse Products
          </Link>
        </div>
      </div>
    </section>
  );
}
