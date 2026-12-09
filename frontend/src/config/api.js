/** Central API configuration. URLs come from environment variables (see .env.example). */
const env = import.meta.env;

export const USE_MOCKS = env.VITE_USE_MOCKS !== 'false';

export const API_URLS = {
  user: env.VITE_USER_SERVICE_URL || 'http://localhost:8081/api',
  resource: env.VITE_RESOURCE_SERVICE_URL || 'http://localhost:8082/api',
  reservation: env.VITE_RESERVATION_SERVICE_URL || 'http://localhost:8083/api',
  notification: env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084/api',
};

export const DEMO_NOW = env.VITE_DEMO_NOW || '2026-12-01T08:00:00';
