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

export function getReviews(params = {}) {
  return apiRequest(`/reviews${buildQuery(params)}`);
}

export function getReview(id) {
  return apiRequest(`/reviews/${id}`);
}

export function createReview(payload) {
  return apiRequest('/reviews', {
    method: 'POST',
    body: payload
  });
}

export function updateReview(id, payload) {
  return apiRequest(`/reviews/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteReview(id) {
  return apiRequest(`/reviews/${id}`, {
    method: 'DELETE'
  });
}
