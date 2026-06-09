export function CategoryTable({ categories, onDeactivate, onEdit }) {
  if (!categories.length) {
    return (
      <div className="empty-list" role="status">
        No categories found
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.id}>
              <td>{category.name}</td>
              <td>{category.description || '-'}</td>
              <td>
                <span className={category.active ? 'status-pill active' : 'status-pill inactive'}>
                  {category.active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <div className="table-actions">
                  <button type="button" onClick={() => onEdit(category)}>
                    Edit {category.name}
                  </button>
                  <button
                    disabled={!category.active}
                    type="button"
                    onClick={() => onDeactivate(category)}
                  >
                    Deactivate {category.name}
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
