import { API_URLS } from '../config/api';
import { storage } from '../utils/storage';

export class ApiError extends Error {
  constructor(message, status, service) {
    super(message);
    this.status = status;
    this.service = service;
  }
}

/** fetch wrapper used by every real REST call. */
export async function request(service, path, { method = 'GET', body } = {}) {
  const token = storage.get('session')?.token;
  let response;
  try {
    response = await fetch(`${API_URLS[service]}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Service injoignable.', 0, service);
  }
  if (!response.ok) {
    const details = await response.json().catch(() => null);
    throw new ApiError(details?.message || 'La requête a échoué.', response.status, service);
  }
  return response.status === 204 ? null : response.json();
}
