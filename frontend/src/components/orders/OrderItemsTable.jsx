import { formatCurrency } from '../../utils/formatters.js';

export function OrderItemsTable({ items }) {
  if (!items.length) {
    return (
      <div className="empty-list" role="status">
        No order items found
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table order-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Category</th>
            <th scope="col">Price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Line total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="table-product">
                  <img src={item.imageUrl} alt={item.productName} />
                  <div>
                    <strong>{item.productName}</strong>
                    <span>Product #{item.productId}</span>
                  </div>
                </div>
              </td>
              <td>{item.categoryName}</td>
              <td>{formatCurrency(item.unitPrice)}</td>
              <td>{item.quantity}</td>
              <td>{formatCurrency(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
