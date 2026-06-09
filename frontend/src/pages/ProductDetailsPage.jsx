import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addCartItem } from '../api/cartApi.js';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import { getCatalogProduct } from '../api/catalogApi.js';
import { formatCurrency, formatStock } from '../utils/formatters.js';

export function ProductDetailsPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [cartError, setCartError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError('');

      try {
        const response = await getCatalogProduct(productId);

        if (active) {
          setProduct(response);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Product could not be loaded');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return <LoadingState label="Loading product" />;
  }

  if (error) {
    return <Alert tone="error">{error}</Alert>;
  }

  if (!product) {
    return <Alert tone="error">Product not found</Alert>;
  }

  async function handleAddToCart(event) {
    event.preventDefault();

    const parsedQuantity = Number(quantity);

    setCartError('');
    setCartMessage('');

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setCartError('Quantity must be at least 1');
      return;
    }

    if (parsedQuantity > product.stockQuantity) {
      setCartError(`Only ${product.stockQuantity} units are available for ${product.name}`);
      return;
    }

    setAdding(true);

    try {
      await addCartItem({
        productId: product.id,
        quantity: parsedQuantity
      });
      setCartMessage(`${product.name} added to cart`);
    } catch (requestError) {
      setCartError(requestError.message || 'Product could not be added to cart');
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="detail-page" aria-labelledby="product-title">
      <Link className="inline-action" to="/customer/products">
        Back to products
      </Link>
      <div className="product-detail">
        <img src={product.imageUrl} alt={product.name} />
        <div className="product-detail-body">
          <div className="product-meta">{product.category?.name}</div>
          <h1 id="product-title">{product.name}</h1>
          <p>{product.description}</p>
          <dl className="metric-list">
            <div>
              <dt>Price</dt>
              <dd>{formatCurrency(product.price)}</dd>
            </div>
            <div>
              <dt>Stock</dt>
              <dd>{formatStock(product.stockQuantity)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{product.active ? 'Active' : 'Inactive'}</dd>
            </div>
          </dl>
          {cartError ? <Alert tone="error">{cartError}</Alert> : null}
          {cartMessage ? <Alert tone="success">{cartMessage}</Alert> : null}
          <form className="detail-cart-form" onSubmit={handleAddToCart}>
            <div className="quantity-field">
              <label htmlFor="product-detail-quantity">Quantity</label>
              <input
                id="product-detail-quantity"
                min="1"
                max={product.stockQuantity}
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>
            <button
              className="primary-action compact-action"
              disabled={adding || product.stockQuantity < 1 || !product.active}
              type="submit"
            >
              {adding ? 'Adding' : 'Add to cart'}
            </button>
            <Link className="secondary-action summary-link" to="/customer/cart">
              View cart
            </Link>
          </form>
        </div>
      </div>
    </section>
  );
}
