const ACCESS_TOKEN_KEY = 'zameenpay_access_token';
const REFRESH_TOKEN_KEY = 'zameenpay_refresh_token';
const ACTIVE_SOCIETY_KEY = 'zameenpay_active_society_id';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
  }
  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(ACTIVE_SOCIETY_KEY);
}

export function getActiveSocietyId() {
  const raw = localStorage.getItem(ACTIVE_SOCIETY_KEY);
  return raw ? Number(raw) : null;
}

export function setActiveSocietyId(societyId) {
  if (societyId) {
    localStorage.setItem(ACTIVE_SOCIETY_KEY, String(societyId));
  } else {
    localStorage.removeItem(ACTIVE_SOCIETY_KEY);
  }
}

export function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}
