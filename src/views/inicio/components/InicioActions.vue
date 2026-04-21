<!-- 
Módulo: InicioActions.vue 
Propósito: Ações rápidas e informações da tela inicial.
Lista de acesso rápido com ícones para funcionalidades principais.
-->
<template>
  <ion-list :inset="true" class="action-list">
    <ion-item button @click="$emit('goToRegistros')">
      <ion-icon :icon="timeOutline" slot="start" class="action-icon"></ion-icon>
      <ion-label>
        <h3>Registros</h3>
        <p>Gerenciar horas trabalhadas</p>
      </ion-label>
    </ion-item>
    
    <ion-item button @click="$emit('goToProjetos')">
      <ion-icon :icon="folderOutline" slot="start" class="action-icon"></ion-icon>
      <ion-label>
        <h3>Projetos</h3>
        <p>Configurar projetos e parâmetros</p>
      </ion-label>
    </ion-item>
    
    <ion-item button @click="$emit('goToConfigs')">
      <ion-icon :icon="settingsOutline" slot="start" class="action-icon"></ion-icon>
      <ion-label>
        <h3>Configurações</h3>
        <p>Empresas e elementos WTG</p>
      </ion-label>
    </ion-item>
  </ion-list>
</template>

<script setup lang="ts">
import { IonList, IonItem, IonLabel, IonIcon } from '@ionic/vue';
import { timeOutline, folderOutline, settingsOutline } from 'ionicons/icons';

defineEmits(['goToRegistros', 'goToProjetos', 'goToConfigs']);
</script>

<style scoped>
.action-list {
  margin-top: 20px;
  margin-bottom: 20px;
}

.action-icon {
  color: var(--ion-color-primary);
  font-size: 20px;
}

ion-item {
  --padding-start: 16px;
  --min-height: 64px;
}

ion-label h3 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
}

ion-label p {
  font-size: 13px;
  color: var(--ion-color-step-600);
  margin: 0;
}
</style>
