import { USE_MOCKS } from '../config/api';
import { request, ApiError } from './apiClient';
import { assertUp } from './mock/mockServer';
import { seedReservations } from '../data/reservations';
import { notificationService } from './notificationService';
import { storage } from '../utils/storage';
import { overlaps } from '../utils/time';

const read = () => storage.get('reservations') || seedReservations;
const write = (list) => storage.set('reservations', list);
const owner = () => storage.get('session')?.user.email.toLowerCase();
// Seed entries have no owner: every demo account sees them.
const mine = (r) => !r.owner || r.owner === owner();

export const reservationService = {
  async list() {
    // REST: GET /reservations/me
    if (!USE_MOCKS) return request('reservation', '/reservations/me');
    await assertUp('reservation');
    return read().filter(mine);
  },

  /** data: { resourceId, resourceName, location, date, start, end } (start/end in minutes). */
  async create(data) {
    // REST: POST /reservations (the backend should trigger the notification itself)
    if (!USE_MOCKS) return request('reservation', '/reservations', { method: 'POST', body: data });
    await assertUp('reservation');
    const all = read();
    const clash = all.some(
      (r) => mine(r) && r.status === 'CONFIRMED' && r.resourceId === data.resourceId &&
        r.date === data.date && overlaps(r, data),
    );
    if (clash) throw new ApiError('Vous avez déjà réservé ce créneau.', 409, 'reservation');
    const reservation = {
      ...data,
      id: crypto.randomUUID?.() || String(Date.now()),
      owner: owner(),
      quantity: 1,
      status: 'CONFIRMED',
      notification: 'QUEUED',
    };
    write([...all, reservation]);
    notificationService.mockDispatch(reservation.id);
    return reservation;
  },

  async cancel(id) {
    // REST: PATCH /reservations/{id}/cancel
    if (!USE_MOCKS) return request('reservation', `/reservations/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' });
    await assertUp('reservation');
    write(read().map((r) => (r.id === id ? { ...r, status: 'CANCELLED' } : r)));
    return null;
  },
};
