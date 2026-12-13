import ChipGroup from '../../components/ui/ChipGroup';
import { dateParts, formatTime, workWeek } from '../../utils/time';

export default function SlotPicker({ date, onDate, slots, start, onStart, durations, hours, onHours }) {
  return (
    <>
      <div className="days" role="group" aria-label="Jour">
        {workWeek(date).map((d) => {
          const { weekday, day } = dateParts(d);
          return (
            <button key={d} type="button" className="option day" aria-pressed={d === date} onClick={() => onDate(d)}>
              <span>{weekday}</span>
              <strong>{day}</strong>
            </button>
          );
        })}
      </div>

      <h3 id="start-label">Heure de début</h3>
      <div className="slots" role="group" aria-labelledby="start-label">
        {slots.map((s) => (
          <button key={s.start} type="button" className="option slot" disabled={!s.available}
            aria-pressed={s.start === start} onClick={() => onStart(s.start)}>
            {formatTime(s.start)}
          </button>
        ))}
      </div>
      <p className="hint">Les créneaux barrés sont déjà réservés.</p>

      <h3>Durée</h3>
      <ChipGroup label="Durée" options={durations} value={hours} onChange={onHours} className="durations" />
    </>
  );
}
