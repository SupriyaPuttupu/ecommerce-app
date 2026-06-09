import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { getRoleHomePath } from '../../auth/roleRoutes.js';
import { useAuth } from '../../auth/useAuth.js';
import { env } from '../../config/env.js';
import { routes } from '../../routes/routeConfig.js';

export function AppLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const location = useLocation();
  const homePath = routes.home;
  const isProductsAliasActive = location.pathname === routes.products;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <Link className="brand-link" to={homePath} aria-label={`${env.appName} home`}>
          {env.appName}
        </Link>
        <nav className="app-nav" aria-label="Primary navigation">
          {isAuthenticated ? (
            <>
              <NavLink to={getRoleHomePath(user.role)}>Dashboard</NavLink>
              {user.role === 'CUSTOMER' ? (
                <>
                  <NavLink
                    className={({ isActive }) => (isActive || isProductsAliasActive ? 'active' : undefined)}
                    to={routes.customerProducts}
                  >
                    Products
                  </NavLink>
                  <NavLink to={routes.customerCart}>Cart</NavLink>
                  <NavLink to={routes.customerOrders}>Orders</NavLink>
                </>
              ) : (
                <>
                  <NavLink to={routes.adminProducts}>Products</NavLink>
                  <NavLink to={routes.adminCategories}>Categories</NavLink>
                </>
              )}
              <span className="signed-in-user" title={user.email}>
                {user.email}
              </span>
              <button className="nav-button" type="button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="app-main" id="main-content" tabIndex="-1">
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <div>
            <p className="footer-brand">{env.appName}</p>
            <p className="footer-copy">Copyright {new Date().getFullYear()}</p>
          </div>
          <div className="footer-meta" aria-label="Application areas">
            <span>Catalog</span>
            <span>Checkout</span>
            <span>Orders</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
