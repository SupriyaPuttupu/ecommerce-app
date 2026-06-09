import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { addCartItem } from '../api/cartApi.js';
import { ProductFilters } from '../components/catalog/ProductFilters.jsx';
import { ProductGrid } from '../components/catalog/ProductGrid.jsx';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import {
  DEFAULT_PAGE_SIZE,
  listCatalogCategories,
  listCatalogProducts
} from '../api/catalogApi.js';

const emptyFilters = {
  categoryId: '',
  maxPrice: '',
  minPrice: '',
  search: ''
};

function getFiltersFromSearchParams(searchParams) {
  return {
    ...emptyFilters,
    search: searchParams.get('search') || ''
  };
}

function filtersMatchSearchParam(current, searchParam) {
  return (
    current.categoryId === '' &&
    current.maxPrice === '' &&
    current.minPrice === '' &&
    current.search === searchParam
  );
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const searchParam = searchParams.get('search') || '';
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(() => getFiltersFromSearchParams(searchParams));
  const [query, setQuery] = useState(() => getFiltersFromSearchParams(searchParams));
  const [page, setPage] = useState(0);
  const [productPage, setProductPage] = useState({
    page: 0,
    products: [],
    size: DEFAULT_PAGE_SIZE,
    totalElements: 0,
    totalPages: 0
  });
  const [cartQuantities, setCartQuantities] = useState({});
  const [addingProductId, setAddingProductId] = useState(null);
  const [cartMessage, setCartMessage] = useState('');
  const [cartError, setCartError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const response = await listCatalogCategories();

        if (active) {
          setCategories(response);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Categories could not be loaded');
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const nextFilters = {
      ...emptyFilters,
      search: searchParam
    };

    setFilters((current) => (filtersMatchSearchParam(current, searchParam) ? current : nextFilters));
    setQuery((current) => (filtersMatchSearchParam(current, searchParam) ? current : nextFilters));
    setPage(0);
  }, [searchParam]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await listCatalogProducts({
        ...query,
        page,
        size: DEFAULT_PAGE_SIZE
      });
      setProductPage(response);
    } catch (requestError) {
      setError(requestError.message || 'Products could not be loaded');
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setPage(0);
    setQuery(filters);
  }

  function handleReset() {
    setFilters(emptyFilters);
    setPage(0);
    setQuery(emptyFilters);
  }

  function handleCartQuantityChange(productId, value) {
    setCartQuantities((current) => ({
      ...current,
      [productId]: value
    }));
  }

  async function handleAddToCart(product) {
    const quantity = Number(cartQuantities[product.id] ?? 1);

    setCartError('');
    setCartMessage('');

    if (!Number.isInteger(quantity) || quantity < 1) {
      setCartError('Quantity must be at least 1');
      return;
    }

    if (quantity > product.stockQuantity) {
      setCartError(`Only ${product.stockQuantity} units are available for ${product.name}`);
      return;
    }

    setAddingProductId(product.id);

    try {
      await addCartItem({
        productId: product.id,
        quantity
      });
      setCartMessage(`${product.name} added to cart`);
    } catch (requestError) {
      setCartError(requestError.message || 'Product could not be added to cart');
    } finally {
      setAddingProductId(null);
    }
  }

  return (
    <section className="page-stack" aria-labelledby="catalog-title">
      <div className="page-header">
        <div>
          <h1 id="catalog-title">Products</h1>
          <p>{productPage.totalElements} matching products</p>
        </div>
        <Link className="secondary-action page-header-action" to="/customer/cart">
          View cart
        </Link>
      </div>
      <div className="catalog-layout">
        <ProductFilters
          categories={categories}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
          onSubmit={handleSubmit}
        />
        <div className="content-panel">
          {error ? <Alert tone="error">{error}</Alert> : null}
          {cartError ? <Alert tone="error">{cartError}</Alert> : null}
          {cartMessage ? <Alert tone="success">{cartMessage}</Alert> : null}
          {loading ? (
            <LoadingState label="Loading products" />
          ) : (
            <ProductGrid
              addingProductId={addingProductId}
              products={productPage.products}
              quantities={cartQuantities}
              onAddToCart={handleAddToCart}
              onQuantityChange={handleCartQuantityChange}
            />
          )}
          <div className="pagination-row">
            <button
              className="secondary-action"
              disabled={page === 0 || loading}
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              Previous
            </button>
            <span>
              Page {productPage.totalPages === 0 ? 0 : productPage.page + 1} of {productPage.totalPages}
            </span>
            <button
              className="secondary-action"
              disabled={loading || page + 1 >= productPage.totalPages}
              type="button"
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
