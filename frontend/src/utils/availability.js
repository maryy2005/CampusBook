import { formatTime, minutesNow, overlaps, today } from './time';

/** Badge and button state of a catalogue card for the chosen date. */
export function availabilityOf({ booked, opening, closing, masculine }, date) {
  const occupied = masculine ? 'Occupé' : 'Occupée';
  if (date < today()) return { free: false, label: 'Date passée' };

  if (date === today()) {
    const current = booked.find((b) => b.start <= minutesNow() && minutesNow() < b.end);
    if (!current) return { free: true, label: 'Libre maintenant' };
    const until = current.untilTomorrow ? 'demain' : formatTime(current.end);
    return { free: false, label: `${occupied} jusqu’à ${until}` };
  }

  let free = false;
  for (let start = opening; start < closing; start += 60) {
    if (!booked.some((b) => overlaps(b, { start, end: start + 60 }))) free = true;
  }
  return { free, label: free ? 'Libre ce jour' : 'Complet ce jour' };
}

/** True when [start, start + hours] fits the opening hours and is not taken or past. */
export function canBook(resource, date, taken, start, hours) {
  const slot = { start, end: start + hours * 60 };
  const past = date < today() || (date === today() && start < minutesNow());
  return !past && slot.end <= resource.closing && !taken.some((t) => overlaps(t, slot));
}
