import { useEffect, useState } from 'react';
import { CategoryForm, emptyCategory } from '../components/admin/CategoryForm.jsx';
import { CategoryTable } from '../components/admin/CategoryTable.jsx';
import { Alert } from '../components/feedback/Alert.jsx';
import { LoadingState } from '../components/feedback/LoadingState.jsx';
import {
  createAdminCategory,
  deactivateAdminCategory,
  listAdminCategories,
  updateAdminCategory
} from '../api/adminCatalogApi.js';

function categoryToForm(category) {
  return {
    active: category.active,
    description: category.description || '',
    name: category.name
  };
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  async function loadCategories() {
    setLoading(true);
    setError('');

    try {
      setCategories(await listAdminCategories());
    } catch (requestError) {
      setError(requestError.message || 'Categories could not be loaded');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function handleChange(event) {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function resetForm() {
    setEditingCategory(null);
    setForm(emptyCategory);
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError('Category name is required');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, form);
      } else {
        await createAdminCategory(form);
      }

      resetForm();
      await loadCategories();
    } catch (requestError) {
      setFormError(requestError.message || 'Category could not be saved');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeactivate(category) {
    setError('');

    try {
      await deactivateAdminCategory(category.id);
      await loadCategories();
    } catch (requestError) {
      setError(requestError.message || 'Category could not be deactivated');
    }
  }

  function handleEdit(category) {
    setEditingCategory(category);
    setForm(categoryToForm(category));
    setFormError('');
  }

  return (
    <section className="page-stack" aria-labelledby="admin-categories-title">
      <div className="page-header">
        <div>
          <h1 id="admin-categories-title">Categories</h1>
          <p>{categories.length} categories</p>
        </div>
      </div>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="admin-layout">
        <CategoryForm
          error={formError}
          form={form}
          isEditing={Boolean(editingCategory)}
          submitting={submitting}
          onCancel={resetForm}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
        <div className="content-panel">
          {loading ? (
            <LoadingState label="Loading categories" />
          ) : (
            <CategoryTable
              categories={categories}
              onDeactivate={handleDeactivate}
              onEdit={handleEdit}
            />
          )}
        </div>
      </div>
    </section>
  );
}
