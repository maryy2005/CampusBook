import { HEALTH_URLS, USE_MOCKS } from '../config/api';
import { request } from './apiClient';
import { isDown } from './mock/mockServer';
import { storage } from '../utils/storage';

const SERVICES = ['user', 'resource', 'reservation', 'notification'];

export const notificationService = {
  /** Up/down state of the four services, shown in the header. */
  async getServicesHealth() {
    if (USE_MOCKS) return SERVICES.map((name) => ({ name, up: !isDown(name) }));
    // REST: GET {each service}/health (Spring Boot Actuator or equivalent)
    return Promise.all(
      SERVICES.map((name) =>
        request(name, '/health', { baseUrl: HEALTH_URLS[name] }).then(() => ({ name, up: true }), () => ({ name, up: false })),
      ),
    );
  },

  /** Returns { [reservationId]: 'SENT' | 'QUEUED' }. */
  async getStatuses(reservations) {
    // REST: GET /notifications?reservationIds=a,b,c
    if (!USE_MOCKS) {
      const ids = reservations.map((r) => encodeURIComponent(r.id)).join(',');
      return ids ? request('notification', `/notifications?reservationIds=${ids}`) : {};
    }
    return Object.fromEntries(reservations.map((r) => [r.id, r.notification]));
  },

  /** MOCK only: marks a queued notification as sent a few seconds later. Nothing is really sent. */
  mockDispatch(reservationId) {
    setTimeout(() => {
      const list = storage.get('reservations');
      if (!list || isDown('notification')) return;
      storage.set('reservations', list.map((r) => (r.id === reservationId ? { ...r, notification: 'SENT' } : r)));
    }, 4000);
  },
};
