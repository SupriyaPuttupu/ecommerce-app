const emptyProduct = {
  active: true,
  categoryId: '',
  description: '',
  imageUrl: '',
  name: '',
  price: '',
  stockQuantity: ''
};

export function ProductForm({
  categories,
  error,
  form,
  isEditing,
  onCancel,
  onChange,
  onSubmit,
  submitting
}) {
  return (
    <form className="admin-form product-form" id="admin-product-form" onSubmit={onSubmit}>
      <h2>{isEditing ? 'Edit product' : 'New product'}</h2>
      {error ? (
        <div className="api-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="form-field">
        <label htmlFor="product-name">Name</label>
        <input id="product-name" name="name" value={form.name} onChange={onChange} />
      </div>
      <div className="form-field">
        <label htmlFor="product-description">Description</label>
        <textarea
          id="product-description"
          name="description"
          rows="5"
          value={form.description}
          onChange={onChange}
        />
      </div>
      <div className="form-field">
        <label htmlFor="product-category">Category</label>
        <select
          id="product-category"
          name="categoryId"
          value={form.categoryId}
          onChange={onChange}
        >
          <option value="">Select category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-row">
        <div className="form-field">
          <label htmlFor="product-price">Price</label>
          <input
            id="product-price"
            min="0.01"
            name="price"
            step="0.01"
            type="number"
            value={form.price}
            onChange={onChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="product-stock">Stock quantity</label>
          <input
            id="product-stock"
            min="0"
            name="stockQuantity"
            step="1"
            type="number"
            value={form.stockQuantity}
            onChange={onChange}
          />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="product-image-url">Image URL</label>
        <input
          id="product-image-url"
          name="imageUrl"
          type="url"
          value={form.imageUrl}
          onChange={onChange}
        />
      </div>
      <label className="checkbox-field">
        <input
          checked={form.active}
          name="active"
          type="checkbox"
          onChange={onChange}
        />
        Active
      </label>
      <div className="button-row">
        <button className="primary-action compact-action" disabled={submitting} type="submit">
          {isEditing ? 'Save product' : 'Create product'}
        </button>
        {isEditing ? (
          <button className="secondary-action" type="button" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

export { emptyProduct };
