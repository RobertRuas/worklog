/**
 * Módulo: stores/auth.ts
 * Propósito: Gerenciar o estado global de autenticação (Token, Usuário).
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

interface User {
  id: number;
  nome: string;
  email: string;
  role: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(JSON.parse(localStorage.getItem('wl_user') || 'null'));
  const token = ref<string | null>(localStorage.getItem('wl_token'));

  const isAuthenticated = computed(() => !!token.value);

  function setAuth(u: User, t: string) {
    user.value = u;
    token.value = t;
    localStorage.setItem('wl_user', JSON.stringify(u));
    localStorage.setItem('wl_token', t);
  }

  function logout() {
    user.value = null;
    token.value = null;
    localStorage.removeItem('wl_user');
    localStorage.removeItem('wl_token');
  }

  return {
    user,
    token,
    isAuthenticated,
    setAuth,
    logout
  };
});
