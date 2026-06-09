export function EmptyState({ children, id = 'workspace-title', message, title }) {
  return (
    <div className="empty-state">
      <h1 id={id}>{title}</h1>
      {message ? <p>{message}</p> : null}
      {children ? <div className="empty-state-actions">{children}</div> : null}
    </div>
  );
}
