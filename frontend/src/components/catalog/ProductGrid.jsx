import { Link } from 'react-router-dom';
import { formatCurrency, formatStock } from '../../utils/formatters.js';

export function ProductGrid({
  addingProductId = null,
  onAddToCart,
  onQuantityChange,
  products,
  quantities = {}
}) {
  if (!products.length) {
    return (
      <div className="empty-list" role="status">
        No products found
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <article className="product-card" key={product.id}>
          <img src={product.imageUrl} alt={product.name} />
          <div className="product-card-body">
            <div className="product-meta">{product.categoryName}</div>
            <h2>
              <Link to={`/customer/products/${product.id}`}>{product.name}</Link>
            </h2>
            <div className="product-card-footer">
              <strong>{formatCurrency(product.price)}</strong>
              <span>{formatStock(product.stockQuantity)}</span>
            </div>
            {onAddToCart ? (
              <div className="add-cart-row">
                <label htmlFor={`product-quantity-${product.id}`}>Quantity for {product.name}</label>
                <input
                  id={`product-quantity-${product.id}`}
                  min="1"
                  max={product.stockQuantity}
                  type="number"
                  value={quantities[product.id] ?? '1'}
                  onChange={(event) => onQuantityChange(product.id, event.target.value)}
                />
                <button
                  className="secondary-action"
                  disabled={addingProductId === product.id || product.stockQuantity < 1}
                  type="button"
                  onClick={() => onAddToCart(product)}
                >
                  {addingProductId === product.id ? 'Adding' : 'Add to cart'}
                </button>
              </div>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
