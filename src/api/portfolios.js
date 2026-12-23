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

export function getPortfolios(params = {}) {
  return apiRequest(`/portfolios${buildQuery(params)}`, { auth: false });
}

export function getPortfolio(id) {
  return apiRequest(`/portfolios/${id}`, { auth: false });
}

export function createPortfolio(payload) {
  return apiRequest('/portfolios', {
    method: 'POST',
    body: payload
  });
}

export function updatePortfolio(id, payload) {
  return apiRequest(`/portfolios/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deletePortfolio(id) {
  return apiRequest(`/portfolios/${id}`, {
    method: 'DELETE'
  });
}
