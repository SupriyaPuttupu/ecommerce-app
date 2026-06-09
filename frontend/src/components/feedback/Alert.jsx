export function Alert({ title, children, tone = 'info', type }) {
  const alertTone = type || tone;
  const role = alertTone === 'error' ? 'alert' : 'status';

  return (
    <div className={`alert alert-${alertTone}`} role={role}>
      {title ? <strong>{title}</strong> : null}
      {children ? <span>{children}</span> : null}
    </div>
  );
}
