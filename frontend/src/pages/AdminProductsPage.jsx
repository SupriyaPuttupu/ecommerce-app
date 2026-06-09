import { useEffect, useState } from 'react';
import { ProductForm, emptyProduct } from '../components/admin/ProductForm.jsx';
import { ProductTable } from '../components/admin/ProductTable.jsx';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import {
  createAdminProduct,
  deactivateAdminProduct,
  listAdminCategories,
  listAdminProducts,
  updateAdminProduct
} from '../api/adminCatalogApi.js';

const ADMIN_PRODUCT_PAGE_SIZE = 10;

function productToForm(product) {
  return {
    active: product.active,
    categoryId: String(product.categoryId),
    description: product.description,
    imageUrl: product.imageUrl,
    name: product.name,
    price: String(product.price),
    stockQuantity: String(product.stockQuantity)
  };
}

export function AdminProductsPage() {
  const [categories, setCategories] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [productPage, setProductPage] = useState({
    page: 0,
    products: [],
    size: ADMIN_PRODUCT_PAGE_SIZE,
    totalElements: 0,
    totalPages: 0
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  async function loadProducts(nextPage = page) {
    setLoading(true);
    setError('');

    try {
      const [categoryResponse, productResponse] = await Promise.all([
        listAdminCategories(),
        listAdminProducts({ page: nextPage, size: ADMIN_PRODUCT_PAGE_SIZE })
      ]);
      setCategories(categoryResponse);
      setProductPage(productResponse);
    } catch (requestError) {
      setError(requestError.message || 'Products could not be loaded');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts(page);
  }, [page]);

  function handleChange(event) {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function resetForm() {
    setEditingProduct(null);
    setForm(emptyProduct);
    setFormError('');
  }

  function validateForm() {
    if (!form.name.trim()) return 'Product name is required';
    if (!form.description.trim()) return 'Product description is required';
    if (!form.categoryId) return 'Category is required';
    if (!form.price || Number(form.price) < 0.01) return 'Price must be at least 0.01';
    if (form.stockQuantity === '' || Number(form.stockQuantity) < 0) return 'Stock quantity cannot be negative';
    if (!form.imageUrl.trim()) return 'Image URL is required';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      if (editingProduct) {
        await updateAdminProduct(editingProduct.id, form);
      } else {
        await createAdminProduct(form);
      }

      resetForm();
      await loadProducts(page);
    } catch (requestError) {
      setFormError(requestError.message || 'Product could not be saved');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeactivate(product) {
    setError('');

    try {
      await deactivateAdminProduct(product.id);
      await loadProducts(page);
    } catch (requestError) {
      setError(requestError.message || 'Product could not be deactivated');
    }
  }

  function handleEdit(product) {
    setEditingProduct(product);
    setForm(productToForm(product));
    setFormError('');
  }

  return (
    <section className="page-stack" aria-labelledby="admin-products-title">
      <div className="page-header">
        <div>
          <h1 id="admin-products-title">Products</h1>
          <p>{productPage.totalElements} products</p>
        </div>
      </div>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="admin-layout">
        <ProductForm
          categories={categories}
          error={formError}
          form={form}
          isEditing={Boolean(editingProduct)}
          submitting={submitting}
          onCancel={resetForm}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
        <div className="content-panel" id="admin-product-list">
          {loading ? (
            <LoadingState label="Loading products" />
          ) : (
            <>
              <ProductTable
                products={productPage.products}
                onDeactivate={handleDeactivate}
                onEdit={handleEdit}
              />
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
            </>
          )}
        </div>
      </div>
    </section>
  );
}
