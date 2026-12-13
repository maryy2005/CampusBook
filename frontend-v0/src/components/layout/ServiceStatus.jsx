import { USE_MOCKS } from '../../config/api';
import { useApp } from '../../context/AppContext';

export default function ServiceStatus() {
  const { health, toggleOutage } = useApp();
  if (!health.length) return null;
  const up = health.filter((s) => s.up).length;
  return (
    <button
      type="button"
      className="status"
      onClick={USE_MOCKS ? toggleOutage : undefined}
      aria-label={USE_MOCKS ? `${up}/${health.length} services simulés` : `${up}/${health.length} services en ligne`}
      title={USE_MOCKS ? 'Mode démonstration : cliquer pour simuler une panne du service Ressources' : undefined}
    >
      <span className={`status__dot ${up < health.length ? 'status__dot--warn' : ''}`} />
      {up}/{health.length}<span className={`status__label${USE_MOCKS ? ' status__label--demo' : ''}`}>{USE_MOCKS ? ' services simulés' : ' services en ligne'}</span>
    </button>
  );
}
