<!-- 
Módulo: App.vue
Propósito: Estrutura raiz da aplicação.
Configurado para que o Menu Lateral (Sanduíche) seja sempre oculto por padrão.
-->
<template>
  <ion-app>
    <!-- Menu Lateral (Side Menu) -->
    <ion-menu content-id="main-content" type="overlay">
      <ion-header>
        <ion-toolbar>
          <ion-title>Menu</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content>
        <ion-list id="menu-list" :inset="true">
          
          <ion-menu-toggle :auto-hide="false">
            <ion-item button router-link="/inicio" router-direction="root">
              <ion-icon slot="start" :icon="homeOutline"></ion-icon>
              <ion-label>Início</ion-label>
            </ion-item>

            <ion-item button router-link="/registros" router-direction="root">
              <ion-icon slot="start" :icon="timeOutline"></ion-icon>
              <ion-label>Registros</ion-label>
            </ion-item>

            <ion-item button router-link="/relatorios" router-direction="root">
              <ion-icon slot="start" :icon="statsChartOutline"></ion-icon>
              <ion-label>Relatórios</ion-label>
            </ion-item>

            <ion-item button router-link="/projetos" router-direction="root">
              <ion-icon slot="start" :icon="folderOutline"></ion-icon>
              <ion-label>Projetos</ion-label>
            </ion-item>

            <ion-item button router-link="/configs" router-direction="root">
              <ion-icon slot="start" :icon="settingsOutline"></ion-icon>
              <ion-label>Configurações</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
      </ion-content>

      <!-- Mini Card de Perfil no Footer -->
      <ion-footer class="ion-no-border menu-footer-card">
        <div class="profile-mini-card">
          <div class="avatar-circle">
            {{ authStore.user?.nome?.substring(0, 1).toUpperCase() || 'U' }}
          </div>
          <div class="user-details">
            <span class="user-name-card">{{ authStore.user?.nome || 'Usuário' }}</span>
            <span class="user-role-card">{{ authStore.user?.email || 'admin@worklog' }}</span>
          </div>
          <div class="logout-action" @click="handleLogout">
            <ion-icon :icon="logOutOutline"></ion-icon>
          </div>
        </div>
      </ion-footer>
    </ion-menu>

    <!-- Container Principal -->
    <ion-router-outlet id="main-content"></ion-router-outlet>
  </ion-app>
</template>

<script setup lang="ts">
import { 
  IonApp, IonRouterOutlet, IonMenu, IonHeader, 
  IonToolbar, IonTitle, IonContent, IonList, IonListHeader, 
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonFooter, menuController
} from '@ionic/vue';
import { homeOutline, settingsOutline, logOutOutline, folderOutline, timeOutline, statsChartOutline } from 'ionicons/icons';
import { useAuthStore } from './stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = async () => {
  authStore.logout();
  await menuController.close();
  router.replace('/login');
};
</script>

<style scoped>
/* Estilização para o Menu iOS */
ion-menu.ios ion-content {
  --background: var(--ion-background-color);
}

ion-menu {
  --width: 280px;
}

ion-item {
  --border-radius: 10px;
  margin-bottom: 4px;
}

/* Profile Mini Card */
.menu-footer-card {
  background: var(--ion-background-color);
  padding: 12px 16px 20px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.profile-mini-card {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  padding: 10px;
  border-radius: 12px;
  gap: 12px;
}

.avatar-circle {
  width: 32px;
  height: 32px;
  background: var(--ion-color-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 13px;
  flex-shrink: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.user-name-card {
  font-size: 13px;
  font-weight: 600;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role-card {
  font-size: 10px;
  opacity: 0.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.logout-action {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-color-danger);
  font-size: 18px;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.logout-action:hover {
  opacity: 1;
}
</style>
