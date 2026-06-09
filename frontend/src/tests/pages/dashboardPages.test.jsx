import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CustomerDashboard } from '../../components/dashboard/CustomerDashboard.jsx';

function LocationProbe() {
  const location = useLocation();

  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

describe('dashboard pages', () => {
  it('navigates customer dashboard searches to the products query route', async () => {
    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
      >
        <Routes>
          <Route
            path="/"
            element={(
              <>
                <CustomerDashboard user={{ username: 'customer', role: 'CUSTOMER' }} />
                <LocationProbe />
              </>
            )}
          />
          <Route path="/products" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.type(screen.getByRole('searchbox', { name: /search products/i }), 'trail shoe');
    await userEvent.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent('/products?search=trail+shoe');
    });
  });
});
