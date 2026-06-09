import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from '../components/feedback/Alert.jsx';
import { CartItemRow } from '../components/cart/CartItemRow.jsx';
import { CartSummary } from '../components/cart/CartSummary.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { getCart, removeCartItem, updateCartItem } from '../api/cartApi.js';

function getCartTotal(cart) {
  if (cart?.totalAmount !== undefined && cart?.totalAmount !== null) {
    return cart.totalAmount;
  }

  return (cart?.items || []).reduce((total, item) => total + Number(item.lineTotal || 0), 0);
}

function buildQuantityDrafts(items) {
  return items.reduce((drafts, item) => ({
    ...drafts,
    [item.id]: String(item.quantity)
  }), {});
}

export function CartPage() {
  const [cart, setCart] = useState(null);
  const [draftQuantities, setDraftQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingItemId, setUpdatingItemId] = useState(null);

  const syncCart = useCallback((nextCart) => {
    setCart(nextCart);
    setDraftQuantities(buildQuantityDrafts(nextCart?.items || []));
  }, []);

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await getCart();
      syncCart(response);
    } catch (requestError) {
      setError(requestError.message || 'Cart could not be loaded');
    } finally {
      setLoading(false);
    }
  }, [syncCart]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const itemCount = useMemo(
    () => (cart?.items || []).reduce((total, item) => total + Number(item.quantity || 0), 0),
    [cart]
  );

  function handleQuantityChange(itemId, value) {
    setDraftQuantities((current) => ({
      ...current,
      [itemId]: value
    }));
  }

  async function handleUpdate(item) {
    const quantity = Number(draftQuantities[item.id]);

    setError('');
    setMessage('');

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Quantity must be at least 1');
      return;
    }

    if (quantity > item.availableStock) {
      setError(`Only ${item.availableStock} units are available for ${item.productName}`);
      return;
    }

    setUpdatingItemId(item.id);

    try {
      const response = await updateCartItem(item.id, quantity);
      syncCart(response);
      setMessage(`${item.productName} quantity updated`);
    } catch (requestError) {
      setError(requestError.message || 'Cart item could not be updated');
    } finally {
      setUpdatingItemId(null);
    }
  }

  async function handleRemove(item) {
    setError('');
    setMessage('');
    setUpdatingItemId(item.id);

    try {
      const response = await removeCartItem(item.id);
      syncCart(response);
      setMessage(`${item.productName} removed from cart`);
    } catch (requestError) {
      setError(requestError.message || 'Cart item could not be removed');
    } finally {
      setUpdatingItemId(null);
    }
  }

  if (loading) {
    return <LoadingState label="Loading cart" />;
  }

  return (
    <section className="page-stack" aria-labelledby="cart-title">
      <div className="page-header">
        <div>
          <h1 id="cart-title">Cart</h1>
          <p>{itemCount} items in your cart</p>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      {!cart?.items?.length ? (
        <section className="workspace-panel" aria-label="Empty cart">
          <EmptyState
            title="Your cart is empty"
            message="Products added from the catalog will appear here."
          />
        </section>
      ) : (
        <div className="cart-layout">
          <section className="content-panel" aria-label="Cart items">
            <div className="table-wrap">
              <table className="data-table cart-table">
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                    <th scope="col">Line total</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <CartItemRow
                      item={item}
                      key={item.id}
                      quantity={draftQuantities[item.id] ?? String(item.quantity)}
                      updating={updatingItemId === item.id}
                      onQuantityChange={handleQuantityChange}
                      onRemove={handleRemove}
                      onUpdate={handleUpdate}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <CartSummary itemCount={itemCount} totalAmount={getCartTotal(cart)} />
        </div>
      )}
    </section>
  );
}
