export function LoadingState({ label = 'Loading', panel = false }) {
  return (
    <div className={`loading-state${panel ? ' loading-panel' : ''}`} role="status" aria-live="polite">
      <span className="loading-dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
