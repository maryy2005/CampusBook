/** Central API configuration. URLs come from environment variables (see .env.example). */
const env = import.meta.env;
const trimTrailingSlash = (url) => {
  let normalized = url;
  while (normalized.endsWith('/')) normalized = normalized.slice(0, -1);
  return normalized;
};

export const USE_MOCKS = env.VITE_USE_MOCKS === 'true';
export const USE_DEMO_AUTH = env.VITE_USE_DEMO_AUTH === 'true';

export const API_URLS = Object.fromEntries(
  Object.entries({
    user: env.VITE_USER_SERVICE_URL || 'http://localhost:8081/api',
    resource: env.VITE_RESOURCE_SERVICE_URL || 'http://localhost:8082/api',
    reservation: env.VITE_RESERVATION_SERVICE_URL || 'http://localhost:8083/api',
    notification: env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084/api',
  }).map(([service, url]) => [service, trimTrailingSlash(url)]),
);

const healthUrl = (apiUrl) => {
  const serviceRoot = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
  return `${serviceRoot}/health`;
};
export const HEALTH_URLS = Object.fromEntries(
  Object.entries(API_URLS).map(([service, apiUrl]) => [service, healthUrl(apiUrl)]),
);

export const DEMO_NOW = env.VITE_DEMO_NOW || '2026-12-01T08:00:00';

