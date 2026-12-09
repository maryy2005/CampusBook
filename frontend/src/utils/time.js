import { USE_MOCKS, DEMO_NOW } from '../config/api';

export const now = () => (USE_MOCKS ? new Date(DEMO_NOW) : new Date());

const pad = (n) => String(n).padStart(2, '0');
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISODate = (s) => new Date(`${s}T00:00:00`);
export const isValidISODate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(fromISODate(s).getTime());
export const today = () => toISODate(now());
export const minutesNow = () => now().getHours() * 60 + now().getMinutes();
export const formatTime = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const formatRange = ({ start, end }) => `${formatTime(start)} – ${formatTime(end)}`;
export const overlaps = (a, b) => a.start < b.end && b.start < a.end;

const part = (date, options) => new Intl.DateTimeFormat('fr-FR', options).format(fromISODate(date));
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const dateParts = (date) => ({
  weekday: capitalize(part(date, { weekday: 'short' })),
  day: fromISODate(date).getDate(),
  month: part(date, { month: 'short' }),
});
export const longDate = (date) =>
  `${capitalize(part(date, { weekday: 'long' }))} ${fromISODate(date).getDate()} ${part(date, { month: 'long' })}`;

/** Monday to Friday of the week holding `date`; a weekend moves to the next week. */
export function workWeek(date) {
  const d = fromISODate(date);
  const day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? 1 : day === 6 ? 2 : 1 - day));
  return Array.from({ length: 5 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return toISODate(x);
  });
}
