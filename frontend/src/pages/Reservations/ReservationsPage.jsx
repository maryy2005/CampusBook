import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OutageBanner from '../../components/common/OutageBanner';
import StateMessage from '../../components/common/StateMessage';
import ReservationCard from './ReservationCard';
import { useApp } from '../../context/AppContext';
import { useAsync } from '../../hooks/useAsync';
import { reservationService } from '../../services/reservationService';
import { notificationService } from '../../services/notificationService';
import { minutesNow, today } from '../../utils/time';
import './reservations.css';

const isPast = (r) => r.status === 'CANCELLED' || r.date < today() || (r.date === today() && r.end <= minutesNow());
const byDate = (a, b) => a.date.localeCompare(b.date) || a.start - b.start;

export default function ReservationsPage() {
  const { resourcesDown, revision } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('upcoming');
  const [actionError, setActionError] = useState('');

  const { data, error, loading, reload } = useAsync(async () => {
    const list = await reservationService.list();
    // A Notification service failure must not hide the reservations.
    const notifications = await notificationService.getStatuses(list).catch(() => ({}));
    return { list, notifications };
  }, [revision]);

  // Refresh while a notification is still queued.
  const pending = data?.list.some((r) => data.notifications[r.id] === 'QUEUED');
  useEffect(() => {
    if (!pending) return undefined;
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [pending, reload]);

  const cancel = async (id) => {
    setActionError('');
    try {
      await reservationService.cancel(id);
      reload();
    } catch (e) {
      setActionError(`Annulation impossible. ${e.message}`);
    }
  };

  const upcoming = (data?.list || []).filter((r) => !isPast(r)).sort(byDate);
  const past = (data?.list || []).filter(isPast).sort(byDate).reverse();
  const shown = tab === 'upcoming' ? upcoming : past;

  let content;
  if (error) {
    content = <StateMessage title="Impossible de charger vos réservations" text={error.message} action="Réessayer" onAction={reload} />;
  } else if (loading && !data) {
    content = <StateMessage busy title="Chargement de vos réservations…" />;
  } else if (!shown.length) {
    content = tab === 'upcoming'
      ? <StateMessage title="Aucune réservation à venir" action="Parcourir les ressources" onAction={() => navigate('/ressources')} />
      : <StateMessage title="Aucune réservation passée" />;
  } else {
    content = (
      <ul className="reservation-list">
        {shown.map((r) => (
          <ReservationCard key={r.id} reservation={r} notification={data.notifications[r.id]}
            onCancel={tab === 'upcoming' ? cancel : undefined} />
        ))}
      </ul>
    );
  }

  return (
    <div className="reservations">
      {resourcesDown && <OutageBanner />}
      <div className="reservations__head">
        <h1>Mes réservations</h1>
        <div className="segmented" role="group" aria-label="Période">
          <button type="button" aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>
            À venir{data && ` (${upcoming.length})`}
          </button>
          <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>Passées</button>
        </div>
      </div>
      {actionError && <p className="field__error" role="alert">{actionError}</p>}
      {content}
    </div>
  );
}
