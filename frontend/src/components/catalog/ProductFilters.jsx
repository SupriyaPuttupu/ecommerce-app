export function ProductFilters({
  categories,
  filters,
  onChange,
  onSubmit,
  onReset
}) {
  return (
    <form className="filters-panel" onSubmit={onSubmit}>
      <div className="form-field">
        <label htmlFor="catalog-search">Search</label>
        <input
          id="catalog-search"
          name="search"
          type="search"
          value={filters.search}
          onChange={onChange}
        />
      </div>
      <div className="form-field">
        <label htmlFor="catalog-category">Category</label>
        <select
          id="catalog-category"
          name="categoryId"
          value={filters.categoryId}
          onChange={onChange}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-row">
        <div className="form-field">
          <label htmlFor="catalog-min-price">Minimum price</label>
          <input
            id="catalog-min-price"
            min="0"
            name="minPrice"
            step="0.01"
            type="number"
            value={filters.minPrice}
            onChange={onChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="catalog-max-price">Maximum price</label>
          <input
            id="catalog-max-price"
            min="0"
            name="maxPrice"
            step="0.01"
            type="number"
            value={filters.maxPrice}
            onChange={onChange}
          />
        </div>
      </div>
      <div className="button-row">
        <button className="primary-action compact-action" type="submit">
          Apply filters
        </button>
        <button className="secondary-action" type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </form>
  );
}
