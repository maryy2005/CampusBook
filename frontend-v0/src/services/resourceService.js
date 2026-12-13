import { USE_MOCKS } from '../config/api';
import { request } from './apiClient';
import { assertUp } from './mock/mockServer';
import { resources, bookedSlots } from '../data/resources';

const bookedFor = (id, date) => bookedSlots[date]?.[id] || [];

export const resourceService = {
  /** Resources with the periods already taken on `date` (YYYY-MM-DD). */
  async getResources(date) {
    // REST: GET /resources?date=YYYY-MM-DD
    if (!USE_MOCKS) return request('resource', `/resources?date=${date}`);
    await assertUp('resource');
    return resources.map((r) => ({ ...r, booked: bookedFor(r.id, date) }));
  },

  async getResource(id, date) {
    // REST: GET /resources/{id}?date=YYYY-MM-DD
    if (!USE_MOCKS) return request('resource', `/resources/${encodeURIComponent(id)}?date=${date}`);
    await assertUp('resource');
    const resource = resources.find((r) => r.id === id);
    return resource ? { ...resource, booked: bookedFor(id, date) } : null;
  },
};
