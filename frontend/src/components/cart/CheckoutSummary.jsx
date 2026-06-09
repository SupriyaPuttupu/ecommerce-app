import { formatCurrency } from '../../utils/formatters.js';

export function CheckoutSummary({ cart }) {
  if (!cart.items.length) {
    return null;
  }

  return (
    <div className="table-wrap">
      <table className="data-table cart-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Line total</th>
          </tr>
        </thead>
        <tbody>
          {cart.items.map((item) => (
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
