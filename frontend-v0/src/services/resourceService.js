import { USE_MOCKS } from '../config/api';
import { request } from './apiClient';
import { assertUp } from './mock/mockServer';
import { resources, bookedSlots } from '../data/resources';

// Backend: heures entières. Frontend: minutes depuis minuit.
function fromApiResource(resource) {
  return {
    ...resource,
    opening: Number(resource.opening) * 60,
    closing: Number(resource.closing) * 60,
    active: resource.active !== false,
    status: resource.active === false ? 'Inactif' : 'Actif',
    reservations: Array.isArray(resource.booked) ? resource.booked.length : 0,
  };
}

function toApiResource(resource) {
  return {
    id: resource.id,
    name: resource.name,
    category: resource.category,
    location: resource.location,
    summary: resource.summary,
    opening: Math.round(Number(resource.opening) / 60),
    closing: Math.round(Number(resource.closing) / 60),
    maxHours: Number(resource.maxHours),
    capacity: resource.capacity ? Number(resource.capacity) : null,
    active: resource.active ?? resource.status !== 'Inactif',
    access: resource.access,
    masculine: resource.masculine ?? true,
    specs: (resource.specs || []).map((spec) => {
      if (Array.isArray(spec)) {
        return { label: spec[0], value: spec[1] };
      }
      return spec;
    }),
  };
}

const bookedFor = (id, date) => bookedSlots[date]?.[id] || [];

export const resourceService = {
  async getResources(date) {
    if (!USE_MOCKS) {
      const data = await request('resource', `/resources?date=${date}`);
      return data.map(fromApiResource);
    }

    await assertUp('resource');
    return resources.map((r) => ({ ...r, booked: bookedFor(r.id, date) }));
  },

  async getResource(id, date) {
    if (!USE_MOCKS) {
      const data = await request(
        'resource',
        `/resources/${encodeURIComponent(id)}?date=${date}`
      );
      return fromApiResource(data);
    }

    await assertUp('resource');
    const resource = resources.find((r) => r.id === id);
    return resource ? { ...resource, booked: bookedFor(id, date) } : null;
  },

  async getAdminResources(filters = {}) {
    const params = new URLSearchParams();

    if (filters.category) params.set('category', filters.category);
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.active !== undefined && filters.active !== null) {
      params.set('active', String(filters.active));
    }

    const query = params.toString();
    const data = await request(
      'resource',
      `/resources/admin${query ? `?${query}` : ''}`
    );
    return data.map(fromApiResource);
  },

  async createResource(resource) {
    return request('resource', '/resources/admin', {
      method: 'POST',
      body: toApiResource(resource),
    });
  },

  async updateResource(id, resource) {
    return request('resource', `/resources/admin/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: toApiResource(resource),
    });
  },

  async updateResourceStatus(id, active) {
    return request('resource', `/resources/admin/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { active },
    });
  },

  async deleteResource(id) {
    return request('resource', `/resources/admin/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
