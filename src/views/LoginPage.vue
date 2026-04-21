<!-- 
Módulo: LoginPage.vue 
Propósito: Tela de Autenticação / Login. 
Atua apenas como ORQUESTRADORA raiz.
-->
<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="orchestrator-centered">
        <LoginForm />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import LoginForm from './auth/components/LoginForm.vue';
</script>

<style scoped>
.orchestrator-centered {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  max-width: 400px;
  margin: 0 auto;
}
</style>
