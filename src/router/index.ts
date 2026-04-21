/**
 * Módulo: router/index.ts
 * Propósito: Gerenciamento de rotas e Guards de Autenticação.
 */

import { createRouter, createWebHashHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import InicioPage from '../views/InicioPage.vue';
import ConfigsPage from '../views/ConfigsPage.vue';
import ProjetosPage from '../views/ProjetosPage.vue';
import LoginPage from '../views/LoginPage.vue';
import RegistrosPage from '../views/RegistrosPage.vue';
import RelatoriosPage from '../views/RelatoriosPage.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/inicio'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { public: true }
  },
  {
    path: '/inicio',
    name: 'Inicio',
    component: InicioPage
  },
  {
    path: '/registros',
    name: 'Registros',
    component: RegistrosPage
  },
  {
    path: '/projetos',
    name: 'Projetos',
    component: ProjetosPage
  },
  {
    path: '/configs',
    name: 'Configs',
    component: ConfigsPage
  },
  {
    path: '/relatorios',
    name: 'Relatorios',
    component: RelatoriosPage
  }
];

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes
});

// Guard de Autenticação Global
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  // Se a rota NÃO for pública e o usuário não estiver autenticado
  if (!to.meta.public && !authStore.isAuthenticated) {
    next('/login');
  } else {
    // Se o usuário já estiver logado e tentar ir para o login
    if (to.path === '/login' && authStore.isAuthenticated) {
      next('/inicio');
    } else {
      next();
    }
  }
});

export default router;
