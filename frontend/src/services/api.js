import axios from 'axios';
import { notifyContentUpdated } from './contentUpdates';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => {
    const method = res.config.method?.toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method)
      && window.location.pathname.startsWith('/portal-internal-dispar/')
      && !res.config.url?.startsWith('/auth/')) {
      notifyContentUpdated();
    }
    return res;
  },
  (err) => {
    const isAuthRequest = err.config?.url?.includes('/auth/login');
    const onLoginPage = window.location.pathname === '/portal-internal-dispar/login';
    if (err.response?.status === 401 && !isAuthRequest && !onLoginPage) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/portal-internal-dispar/login';
    }
    return Promise.reject(err);
  }
);

export default api;
