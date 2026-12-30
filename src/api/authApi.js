import apiClient from './client';

export async function loginUser(credentials) {
  const { data } = await apiClient.post('/auth/login/', credentials, { skipAuth: true });
  return data;
}

export async function registerBuyer(payload) {
  const { data } = await apiClient.post('/auth/register/', payload, { skipAuth: true });
  return data;
}

export async function logoutUser(refresh) {
  const { data } = await apiClient.post('/auth/logout/', { refresh });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get('/auth/me/');
  return data;
}

export async function updateCurrentProfile(payload) {
  const { data } = await apiClient.patch('/auth/me/', payload);
  return data;
}

export async function changePassword(payload) {
  const { data } = await apiClient.post('/auth/password/change/', payload);
  return data;
}

export async function requestPasswordReset(email) {
  const { data } = await apiClient.post('/auth/password/reset/', { email }, { skipAuth: true });
  return data;
}

export async function confirmPasswordReset(payload) {
  const { data } = await apiClient.post('/auth/password/reset/confirm/', payload, {
    skipAuth: true,
  });
  return data;
}

export async function acceptInvitation(payload) {
  const { data } = await apiClient.post('/auth/invitations/accept/', payload);
  return data;
}

export async function requestEmailVerification() {
  const { data } = await apiClient.post('/auth/email/verify/request/');
  return data;
}
