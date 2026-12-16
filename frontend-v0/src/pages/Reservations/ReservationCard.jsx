import { useState } from 'react';
import { Ban, Check, Clock } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { dateParts, formatRange } from '../../utils/time';

function statusBadge({ status }, notification) {
  if (status === 'CANCELLED') return <Badge tone="neutral" icon={Ban}>Annulée</Badge>;
  if (notification === 'SENT') return <Badge icon={Check}>Confirmée · notification envoyée</Badge>;
  if (notification === 'QUEUED') return <Badge tone="info" icon={Clock}>Confirmée · notification en file d'attente</Badge>;
  return <Badge icon={Check}>Confirmée</Badge>;
}

export default function ReservationCard({ reservation, notification, onCancel }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const { weekday, day, month } = dateParts(reservation.date);
  const name = reservation.resourceName + (reservation.quantity > 1 ? ` × ${reservation.quantity}` : '');

  const cancel = async () => {
    if (!asking) return setAsking(true);
    setBusy(true);
    await onCancel(reservation.id);
    setBusy(false);
    setAsking(false);
  };

  return (
    <li className="card reservation">
      <time className="reservation__date" dateTime={reservation.date}>
        <span>{weekday}</span><strong>{day}</strong><span>{month}</span>
      </time>
      <div className="reservation__main">
        <h2>{name}</h2>
        <p>{formatRange(reservation)} · {reservation.location}</p>
      </div>
      <div className="reservation__side">
        {statusBadge(reservation, notification)}
        {onCancel && (
          <Button variant={asking ? 'danger' : 'neutral'} disabled={busy} onClick={cancel}
            onBlur={() => !busy && setAsking(false)} aria-label={`${asking ? 'Confirmer l’annulation' : 'Annuler'} : ${name}`}>
            {asking ? 'Confirmer ?' : 'Annuler'}
          </Button>
        )}
      </div>
    </li>
  );
}
