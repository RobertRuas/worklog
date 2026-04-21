/**
 * Módulo: api/api.ts
 * Propósito: Instância do Axios para comunicação com o Backend.
 * Inclui interceptores para anexar automaticamente o token Bearer.
 */

import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const api = axios.create({
  baseURL: `http://${window.location.hostname}:3333/api`
});

// Interceptor para requisições
api.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor para tratamento de erros globais (ex: 401 desloga)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
      window.location.href = '/#/login';
    }
    return Promise.reject(error);
  }
);

export default api;
