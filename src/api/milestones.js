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

export function getMilestones(params = {}) {
  return apiRequest(`/milestones${buildQuery(params)}`);
}

export function getMilestone(id) {
  return apiRequest(`/milestones/${id}`);
}

export function createMilestone(payload) {
  return apiRequest('/milestones', {
    method: 'POST',
    body: payload
  });
}

export function updateMilestone(id, payload) {
  return apiRequest(`/milestones/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteMilestone(id) {
  return apiRequest(`/milestones/${id}`, {
    method: 'DELETE'
  });
}
