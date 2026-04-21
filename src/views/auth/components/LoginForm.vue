<!-- 
Módulo: LoginForm.vue 
Propósito: Formulário de login com visual nativo iOS.
-->
<template>
  <div class="login-wrapper">
    <div class="login-header">
      <h2 class="auth-title">Entrar</h2>
      <p class="auth-subtitle">Acesse sua conta para gerenciar registros.</p>
    </div>

    <ion-list :inset="true" class="ion-no-margin">
      <ion-item>
        <ion-label position="stacked">Email</ion-label>
        <ion-input 
          v-model="email" 
          type="email" 
          placeholder="seu@email.com"
        ></ion-input>
      </ion-item>

      <ion-item>
        <ion-label position="stacked">Senha</ion-label>
        <ion-input 
          v-model="password" 
          type="password" 
          placeholder="••••••••"
        ></ion-input>
      </ion-item>
    </ion-list>

    <div class="ion-padding">
      <ion-button expand="block" shape="round" class="login-btn" @click="handleLogin" :disabled="loading">
        <ion-spinner v-if="loading" name="crescent"></ion-spinner>
        <span v-else>Entrar</span>
      </ion-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { 
  IonList, IonItem, IonLabel, IonInput, IonButton, IonSpinner, toastController 
} from '@ionic/vue';
import api from '../../../api/api';
import { useAuthStore } from '../../../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('admin@sempre');
const password = ref('sempre');
const loading = ref(false);

const handleLogin = async () => {
  if (!email.value || !password.value) {
    showToast('Preencha todos os campos', 'warning');
    return;
  }

  loading.value = true;
  try {
    const response = await api.post('/auth/login', {
      email: email.value,
      password: password.value
    });

    authStore.setAuth(response.data.user, response.data.token);
    showToast('Sucesso!', 'success');
    router.replace('/inicio');
  } catch (error: any) {
    const msg = error.response?.data?.message || 'Erro ao entrar';
    showToast(msg, 'danger');
  } finally {
    loading.value = false;
  }
};

async function showToast(message: string, color: string) {
  const toast = await toastController.create({
    message,
    duration: 2000,
    color,
    position: 'bottom',
    cssClass: 'custom-toast'
  });
  await toast.present();
}
</script>

<style scoped>
.login-wrapper {
  padding-top: 40px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--ion-text-color);
}

.auth-subtitle {
  font-size: 15px;
  color: var(--ion-color-step-600);
}

.login-btn {
  margin-top: 20px;
  height: 52px;
  font-weight: 600;
}
</style>
