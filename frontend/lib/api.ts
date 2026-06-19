import axios from 'axios';
import { getAccessToken } from './auth';

const directLocalApiUrl = 'http://localhost:8000/api';

const api = axios.create({
  // The user still opens only http://localhost:3000.
  // API requests go directly to Django on localhost:8000 to avoid Next proxy HTML error pages.
  baseURL: process.env.NEXT_PUBLIC_API_URL || directLocalApiUrl,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const publicAuthEndpoints = ['/auth/register/', '/auth/login/', '/auth/refresh/'];
  const requestUrl = config.url || '';
  const isPublicAuthEndpoint = publicAuthEndpoints.some((endpoint) => requestUrl.endsWith(endpoint));

  if (!isPublicAuthEndpoint) {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export default api;
