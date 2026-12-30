import apiClient from './client';

export async function fetchApiHealth() {
  const { data } = await apiClient.get('/health/', { skipAuth: true });
  return data;
}
