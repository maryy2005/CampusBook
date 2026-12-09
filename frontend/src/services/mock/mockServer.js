/** Helpers that imitate network latency and service outages. Not used with a real backend. */
import { ApiError } from '../apiClient';
import { storage } from '../../utils/storage';

export const delay = (value, ms = 250) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const isDown = (service) => (storage.get('outages') || []).includes(service);

export function setDown(service, down) {
  const others = (storage.get('outages') || []).filter((s) => s !== service);
  storage.set('outages', down ? [...others, service] : others);
}

export async function assertUp(service) {
  await delay();
  if (isDown(service)) throw new ApiError('Service injoignable.', 503, service);
}
