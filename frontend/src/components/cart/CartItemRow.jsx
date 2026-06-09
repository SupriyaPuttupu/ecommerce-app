import { formatCurrency, formatStock } from '../../utils/formatters.js';

export function CartItemRow({
  item,
  quantity,
  updating,
  onQuantityChange,
  onRemove,
  onUpdate
}) {
  const quantityInputId = `cart-item-quantity-${item.id}`;

  return (
    <tr>
      <td>
        <div className="table-product">
          <img src={item.imageUrl} alt={item.productName} />
          <div>
            <strong>{item.productName}</strong>
            <span>{formatStock(item.availableStock)}</span>
          </div>
        </div>
      </td>
      <td>{formatCurrency(item.unitPrice)}</td>
      <td>
        <div className="quantity-field">
          <label htmlFor={quantityInputId}>Quantity for {item.productName}</label>
          <input
            id={quantityInputId}
            min="1"
            max={item.availableStock}
            type="number"
            value={quantity}
            onChange={(event) => onQuantityChange(item.id, event.target.value)}
          />
        </div>
      </td>
      <td>{formatCurrency(item.lineTotal)}</td>
      <td>
        <div className="table-actions">
          <button disabled={updating} type="button" onClick={() => onUpdate(item)}>
            Update {item.productName}
          </button>
          <button disabled={updating} type="button" onClick={() => onRemove(item)}>
            Remove {item.productName}
          </button>
        </div>
      </td>
    </tr>
  );
}
