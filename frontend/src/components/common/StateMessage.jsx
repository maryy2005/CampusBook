import Button from '../ui/Button';

/** Loading, empty and error states. */
export default function StateMessage({ title, text, action, onAction, busy }) {
  return (
    <div className="state" role={busy ? 'status' : undefined}>
      {busy && <span className="spinner" aria-hidden="true" />}
      <p className="state__title">{title}</p>
      {text && <p>{text}</p>}
      {action && <Button variant="outline" onClick={onAction}>{action}</Button>}
    </div>
  );
}
