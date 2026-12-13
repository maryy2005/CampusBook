import { API_URLS } from '../config/api';
import { storage } from '../utils/storage';

export class ApiError extends Error {
  constructor(message, status, service) {
    super(message);
    this.status = status;
    this.service = service;
  }
}

async function readResponse(response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** fetch wrapper used by every real REST call. */
export async function request(service, path, { method = 'GET', body, baseUrl = API_URLS[service] } = {}) {
  if (!baseUrl) throw new ApiError('Service API non configuré.', 0, service);

  const token = storage.get('session')?.token;
  let response;
  try {
    response = await fetch(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Service injoignable. Vérifiez son URL, son démarrage et la configuration CORS.', 0, service);
  }

  const payload = await readResponse(response);
  if (!response.ok) {
    const message = typeof payload === 'string'
      ? payload.slice(0, 240)
      : payload?.message || payload?.detail || payload?.error;
    throw new ApiError(message || 'La requête a échoué.', response.status, service);
  }
  return payload;
}
