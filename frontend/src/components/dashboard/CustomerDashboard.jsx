import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '../../routes/routeConfig.js';

const highlights = [
  'Fresh arrivals',
  'Top categories',
  'Secure checkout'
];

const quickLinks = [
  {
    description: 'Browse the full catalog and add items to your cart.',
    label: 'Products',
    to: routes.products
  },
  {
    description: 'Review quantities and totals before checkout.',
    label: 'Cart',
    to: routes.customerCart
  },
  {
    description: 'Track saved orders and payment status.',
    label: 'Orders',
    to: routes.customerOrders
  }
];

export function CustomerDashboard({ user }) {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  function handleSearch(event) {
    event.preventDefault();
    const trimmedSearch = searchText.trim();

    if (!trimmedSearch) {
      navigate(routes.products);
      return;
    }

    const params = new URLSearchParams({ search: trimmedSearch });
    navigate(`${routes.products}?${params.toString()}`);
  }

  return (
    <section className="dashboard-shell" aria-labelledby="customer-dashboard-title">
      <div className="dashboard-hero">
        <div>
          <span className="dashboard-eyebrow">Customer account</span>
          <h1 id="customer-dashboard-title">Customer Dashboard</h1>
          <p>Welcome back{user?.username ? `, ${user.username}` : ''}. Find products, check your cart, and keep orders moving.</p>
        </div>
        <form className="dashboard-search" role="search" onSubmit={handleSearch}>
          <label htmlFor="dashboard-product-search">Search products</label>
          <div>
            <input
              id="dashboard-product-search"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <button className="primary-action compact-action" type="submit">
              Search
            </button>
          </div>
        </form>
      </div>

      <div className="dashboard-actions">
        <Link className="primary-action compact-action" to={routes.products}>
          Shop Now
        </Link>
      </div>

      <div className="feature-grid" aria-label="Featured highlights">
        {highlights.map((highlight) => (
          <div className="feature-pill" key={highlight}>
            {highlight}
          </div>
        ))}
      </div>

      <div className="dashboard-card-grid" aria-label="Customer quick links">
        {quickLinks.map((link) => (
          <Link className="dashboard-card" key={link.label} to={link.to}>
            <span>{link.label}</span>
            <p>{link.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
