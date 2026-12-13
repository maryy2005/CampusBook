import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Button from '../../components/ui/Button';
import OutageBanner from '../../components/common/OutageBanner';
import StateMessage from '../../components/common/StateMessage';
import ResourceInfo from './ResourceInfo';
import SlotPicker from './SlotPicker';
import { useApp } from '../../context/AppContext';
import { useAsync } from '../../hooks/useAsync';
import { resourceService } from '../../services/resourceService';
import { reservationService } from '../../services/reservationService';
import { canBook } from '../../utils/availability';
import { formatRange, isValidISODate, longDate, minutesNow, today } from '../../utils/time';
import './booking.css';

export default function BookingPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const date = isValidISODate(params.get('date')) ? params.get('date') : today();
  const navigate = useNavigate();
  const { revision } = useApp();
  const [chosenStart, setStart] = useState(null);
  const [chosenHours, setHours] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const { data, error, loading, reload } = useAsync(async () => {
    const [resource, reservations] = await Promise.all([
      resourceService.getResource(id, date),
      reservationService.list(),
    ]);
    return { resource, reservations };
  }, [id, date, revision]);

  const back = (
    <Link to="/ressources" className="back">
      <ChevronLeft size={16} aria-hidden="true" /> Retour aux ressources
    </Link>
  );
  const wrap = (content) => <div className="booking">{back}{content}</div>;

  if (error?.service === 'resource') return wrap(<OutageBanner />);
  if (error) return wrap(<StateMessage title="Impossible de charger les créneaux" text={error.message} action="Réessayer" onAction={reload} />);
  if (loading && !data) return wrap(<StateMessage busy title="Chargement…" />);
  const { resource, reservations } = data;
  if (!resource) return wrap(<StateMessage title="Ressource introuvable" />);

  const taken = [
    ...resource.booked,
    ...reservations.filter((r) => r.resourceId === id && r.date === date && r.status === 'CONFIRMED'),
  ];
  const slots = [];
  for (let s = resource.opening; s < resource.closing; s += 60) {
    slots.push({ start: s, available: canBook(resource, date, taken, s, 1) });
  }
  const free = slots.filter((s) => s.available);
  // Default choice: the first free slot at least two hours ahead (10:00 in the demo).
  const suggested = free.find((s) => date !== today() || s.start >= minutesNow() + 120) || free[0];
  const start = free.some((s) => s.start === chosenStart) ? chosenStart : suggested?.start ?? null;
  const durations = Array.from({ length: resource.maxHours }, (_, i) => ({
    id: i + 1,
    label: `${i + 1} h`,
    disabled: start === null || !canBook(resource, date, taken, start, i + 1),
  }));
  const hours = durations.find((d) => d.id === chosenHours && !d.disabled) ? chosenHours : 1;
  const slot = start === null ? null : { start, end: start + hours * 60 };

  const confirm = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await reservationService.create({
        resourceId: resource.id,
        resourceName: resource.name,
        location: resource.location.replace(' · ', ', '),
        date,
        ...slot,
      });
      navigate('/reservations');
    } catch (e) {
      setSubmitError(e.message);
      setSubmitting(false);
      reload();
    }
  };

  return wrap(
    <div className="booking__grid">
      <ResourceInfo resource={resource} />
      <section className="card picker" aria-busy={loading}>
        <h2>Choisir un créneau</h2>
        <SlotPicker
          date={date}
          onDate={(d) => { setParams({ date: d }, { replace: true }); setStart(null); setSubmitError(''); }}
          slots={slots}
          start={start}
          onStart={setStart}
          durations={durations}
          hours={hours}
          onHours={setHours}
        />
        <div className="summary">
          <div>
            <p className="summary__label">Votre réservation</p>
            <p className="summary__value">
              {slot
                ? `${resource.name} · ${longDate(date)} · ${formatRange(slot)}`
                : date < today() ? 'Cette date est passée.' : 'Aucun créneau libre ce jour.'}
            </p>
            {submitError && <p className="field__error" role="alert">{submitError}</p>}
          </div>
          <Button className="summary__button" disabled={!slot || submitting || loading} onClick={confirm}>
            {submitting ? 'Confirmation…' : 'Confirmer la réservation'}
          </Button>
        </div>
      </section>
    </div>,
  );
}
