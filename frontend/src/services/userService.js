import { USE_MOCKS } from '../config/api';
import { request } from './apiClient';
import { assertUp } from './mock/mockServer';
import { storage } from '../utils/storage';

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Demo only: builds a display name such as "Amine K." from prenom.nom@... */
function profileFromEmail(email) {
  const [first, last] = email.split('@')[0].split('.');
  return { firstName: capitalize(first), lastName: capitalize(last || ''), email, role: 'Étudiant' };
}

export const userService = {
  getSession: () => storage.get('session'),

  async login({ email, password }) {
    if (!USE_MOCKS) {
      // REST: POST /auth/login -> { token, user }
      const session = await request('user', '/auth/login', { method: 'POST', body: { email, password } });
      storage.set('session', session);
      return session;
    }
    // MOCK: no authentication happens. Any valid form is accepted; the password is discarded.
    await assertUp('user');
    const known = (storage.get('demoProfiles') || {})[email.toLowerCase()];
    const session = { token: null, user: known || profileFromEmail(email) };
    storage.set('session', session);
    return session;
  },

  async register({ password, ...profile }) {
    if (!USE_MOCKS) {
      // REST: POST /auth/register
      await request('user', '/auth/register', { method: 'POST', body: { ...profile, password } });
    } else {
      // MOCK: remembers the profile (never the password) in this browser.
      await assertUp('user');
      const profiles = storage.get('demoProfiles') || {};
      storage.set('demoProfiles', { ...profiles, [profile.email.toLowerCase()]: profile });
    }
    return this.login({ email: profile.email, password });
  },

  logout() {
    storage.remove('session');
  },

  // Ready for a future profile screen (not part of the prototype).
  getProfile() {
    // REST: GET /users/me
    return USE_MOCKS ? Promise.resolve(storage.get('session')?.user) : request('user', '/users/me');
  },
};
