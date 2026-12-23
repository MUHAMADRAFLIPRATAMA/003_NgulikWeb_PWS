const ACCESS_TOKEN_KEY = 'ngulik.accessToken';
const REFRESH_TOKEN_KEY = 'ngulik.refreshToken';
const USER_KEY = 'ngulik.user';

function getStorage() {
  return typeof window !== 'undefined' ? window.localStorage : null;
}

export function getAccessToken() {
  return getStorage()?.getItem(ACCESS_TOKEN_KEY) || null;
}

export function getRefreshToken() {
  return getStorage()?.getItem(REFRESH_TOKEN_KEY) || null;
}

export function getStoredUser() {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const value = storage.getItem(USER_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveSession({ accessToken, refreshToken, user }) {
  const storage = getStorage();
  if (!storage) return;

  if (!accessToken || !refreshToken) {
    throw new Error('Response autentikasi tidak lengkap.');
  }

  storage.setItem(ACCESS_TOKEN_KEY, accessToken);
  storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  if (user) storage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  const storage = getStorage();
  if (!storage) return;

  storage.removeItem(ACCESS_TOKEN_KEY);
  storage.removeItem(REFRESH_TOKEN_KEY);
  storage.removeItem(USER_KEY);
}
