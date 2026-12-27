import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  saveSession
} from './tokenStorage';

export const AUTH_EXPIRED_EVENT = 'ngulik:auth-expired';

export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let refreshPromise = null;

function getApiUrl(baseUrl) {
  const value = baseUrl || import.meta.env.VITE_API_URL;

  if (!value) {
    throw new ApiError(500, 'VITE_API_URL belum diisi. Salin .env.example menjadi .env.');
  }

  return value.replace(/\/+$/, '');
}

function notifyAuthExpired() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
  }
}

async function parseResponse(response) {
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message || 'Permintaan gagal. Silakan coba lagi.',
      data
    );
  }

  return data;
}

async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    auth = true,
    retry = true,
    baseUrl
  } = options;
  const headers = { Accept: 'application/json' };

  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const accessToken = auth ? getAccessToken() : null;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const url = getApiUrl(baseUrl);
  let response;
  try {
    response = await fetch(`${url}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }

  if (response.status === 401 && auth && retry && getRefreshToken()) {
    try {
      await refreshSession();
    } catch (error) {
      throw error;
    }

    return request(path, { method, body, auth: true, retry: false, baseUrl });
  }

  try {
    return await parseResponse(response);
  } catch (error) {
    if (auth && error.status === 401) {
      clearSession();
      notifyAuthExpired();
    }
    throw error;
  }
}

function refreshSession() {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return Promise.reject(new ApiError(401, 'Sesi berakhir. Silakan login kembali.'));
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const data = await request('/refresh', {
        method: 'POST',
        body: { refreshToken },
        auth: false,
        retry: false
      });
      saveSession(data);
      return data;
    })()
      .catch((error) => {
        clearSession();
        notifyAuthExpired();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export function login(credentials) {
  return request('/login', {
    method: 'POST',
    body: credentials,
    auth: false
  });
}

export function register(payload) {
  return request('/register', {
    method: 'POST',
    body: payload,
    auth: false
  });
}

export async function logout() {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) {
      await request('/logout', {
        method: 'POST',
        body: { refreshToken },
        auth: false,
        retry: false
      });
    }
  } finally {
    clearSession();
  }
}

export { request as apiRequest };
