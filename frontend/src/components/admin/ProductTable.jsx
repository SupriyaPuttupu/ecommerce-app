import { formatCurrency, formatStock } from '../../utils/formatters.js';

export function ProductTable({ onDeactivate, onEdit, products }) {
  if (!products.length) {
    return (
      <div className="empty-list" role="status">
        No products found
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>
                <div className="table-product">
                  <img src={product.imageUrl} alt="" />
                  <span>{product.name}</span>
                </div>
              </td>
              <td>{product.categoryName}</td>
              <td>{formatCurrency(product.price)}</td>
              <td>{formatStock(product.stockQuantity)}</td>
              <td>
                <span className={product.active ? 'status-pill active' : 'status-pill inactive'}>
                  {product.active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <div className="table-actions">
                  <button type="button" onClick={() => onEdit(product)}>
                    Edit {product.name}
                  </button>
                  <button
                    disabled={!product.active}
                    type="button"
                    onClick={() => onDeactivate(product)}
                  >
                    Deactivate {product.name}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
