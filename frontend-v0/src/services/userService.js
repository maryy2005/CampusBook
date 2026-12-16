
import { USE_DEMO_AUTH } from '../config/api';
import { request } from './apiClient';
import { storage } from '../utils/storage';

const DEMO_ACCOUNTS = {
  'lamin.ahmad@edu.uiz.ac.ma': {
    password: 'Student123',
    user: {
      firstName: 'Lamin',
      lastName: 'Ahmad',
      email: 'lamin.ahmad@edu.uiz.ac.ma',
      role: 'Ã‰tudiant',
    },
  },

  'admin@campusbook.com': {
    password: 'Admin123',
    user: {
      firstName: 'Admin',
      lastName: 'CampusBook',
      email: 'admin@campusbook.com',
      role: 'Administrateur',
    },
  },
};

export const userService = {
  getSession: () => storage.get('session'),

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    // Real backend authentication (for later).
    if (!USE_DEMO_AUTH) {
      const session = await request('user', '/auth/login', {
        method: 'POST',
        body: { email: normalizedEmail, password },
      });

      storage.set('session', session);
      return session;
    }

    // Static frontend demonstration accounts.
    const demoAccount = DEMO_ACCOUNTS[normalizedEmail];

    if (!demoAccount || password !== demoAccount.password) {
      throw new Error('Email ou mot de passe incorrect.');
    }

    const session = {
      token: null,
      user: demoAccount.user,
    };

    storage.set('session', session);
    return session;
  },

  async register({ password, ...profile }) {
    const email = profile.email?.trim().toLowerCase();

    if (!email?.endsWith('@edu.uiz.ac.ma')) {
      throw new Error(
        'Veuillez utiliser votre adresse acadÃ©mique @edu.uiz.ac.ma.'
      );
    }

    if (!USE_DEMO_AUTH) {
      return request('user', '/auth/register', {
        method: 'POST',
        body: { ...profile, email, password },
      });
    }

    throw new Error(
      "L'inscription est dÃ©sactivÃ©e pendant cette dÃ©monstration. Utilisez le compte Ã©tudiant fourni."
    );
  },

  logout() {
    storage.remove('session');
  },

  getProfile() {
    return USE_DEMO_AUTH
      ? Promise.resolve(storage.get('session')?.user)
      : request('user', '/users/me');
  },
};

