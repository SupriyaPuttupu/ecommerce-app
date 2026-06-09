import { Navigate, Route, Routes } from 'react-router-dom';
import { EmptyState } from '../components/feedback/EmptyState.jsx';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import { AccessDeniedPage } from '../pages/AccessDeniedPage.jsx';
import { AdminCategoriesPage } from '../pages/AdminCategoriesPage.jsx';
import { AdminOrdersPage } from '../pages/AdminOrdersPage.jsx';
import { AdminProductsPage } from '../pages/AdminProductsPage.jsx';
import { CartPage } from '../pages/CartPage.jsx';
import { CatalogPage } from '../pages/CatalogPage.jsx';
import { CheckoutPage } from '../pages/CheckoutPage.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { LogoutPage } from '../pages/LogoutPage.jsx';
import { OrderConfirmationPage } from '../pages/OrderConfirmationPage.jsx';
import { OrderDetailsPage } from '../pages/OrderDetailsPage.jsx';
import { OrderHistoryPage } from '../pages/OrderHistoryPage.jsx';
import { PaymentPage } from '../pages/PaymentPage.jsx';
import { ProductDetailsPage } from '../pages/ProductDetailsPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { AdminRoute } from './AdminRoute.jsx';
import { CustomerRoute } from './CustomerRoute.jsx';
import { routes } from './routeConfig.js';

function NotFoundRoute() {
  return (
    <section className="workspace-panel" aria-labelledby="not-found-title">
      <EmptyState
        id="not-found-title"
        title="Not found"
        message="No route matched"
      />
    </section>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path={routes.login} element={<LoginPage />} />
        <Route path={routes.register} element={<RegisterPage />} />
        <Route path={routes.logout} element={<LogoutPage />} />
        <Route path={routes.accessDenied} element={<AccessDeniedPage />} />
        <Route element={<CustomerRoute />}>
          <Route path={routes.customerHome} element={<Navigate to={routes.customerProducts} replace />} />
          <Route path={routes.customerCart} element={<CartPage />} />
          <Route path={routes.customerCheckout} element={<CheckoutPage />} />
          <Route path={routes.customerOrders} element={<OrderHistoryPage />} />
          <Route path={routes.customerOrderConfirmation} element={<OrderConfirmationPage />} />
          <Route path={routes.customerOrderPayment} element={<PaymentPage />} />
          <Route path={routes.customerOrderDetails} element={<OrderDetailsPage />} />
          <Route path={routes.products} element={<CatalogPage />} />
          <Route path={routes.customerProducts} element={<CatalogPage />} />
          <Route path={routes.customerProductDetails} element={<ProductDetailsPage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path={routes.adminHome} element={<Navigate to={routes.adminProducts} replace />} />
          <Route path={routes.adminOrders} element={<AdminOrdersPage />} />
          <Route path={routes.adminProducts} element={<AdminProductsPage />} />
          <Route path={routes.adminCategories} element={<AdminCategoriesPage />} />
        </Route>
        <Route path={routes.notFound} element={<NotFoundRoute />} />
      </Route>
    </Routes>
  );
}
