const emptyCategory = {
  active: true,
  description: '',
  name: ''
};

export function CategoryForm({
  error,
  form,
  isEditing,
  onCancel,
  onChange,
  onSubmit,
  submitting
}) {
  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <h2>{isEditing ? 'Edit category' : 'New category'}</h2>
      {error ? (
        <div className="api-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="form-field">
        <label htmlFor="category-name">Name</label>
        <input
          id="category-name"
          name="name"
          value={form.name}
          onChange={onChange}
        />
      </div>
      <div className="form-field">
        <label htmlFor="category-description">Description</label>
        <textarea
          id="category-description"
          name="description"
          rows="4"
          value={form.description}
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
          {isEditing ? 'Save category' : 'Create category'}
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

export { emptyCategory };
