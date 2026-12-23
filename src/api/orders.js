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

export function getOrders(params = {}) {
  return apiRequest(`/orders${buildQuery(params)}`);
}

export function getOrder(id) {
  return apiRequest(`/orders/${id}`);
}

export function createOrder(payload) {
  return apiRequest('/orders', {
    method: 'POST',
    body: payload
  });
}

export function updateOrder(id, payload) {
  return apiRequest(`/orders/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteOrder(id) {
  return apiRequest(`/orders/${id}`, {
    method: 'DELETE'
  });
}
