import { apiRequest } from './client';

function buildQuery(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function getServices(params = {}) {
  return apiRequest(`/services${buildQuery(params)}`, { auth: false });
}

export function getService(id) {
  return apiRequest(`/services/${id}`, { auth: false });
}

export function createService(payload) {
  return apiRequest('/services', {
    method: 'POST',
    body: payload
  });
}

export function updateService(id, payload) {
  return apiRequest(`/services/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteService(id) {
  return apiRequest(`/services/${id}`, {
    method: 'DELETE'
  });
}
