<!-- 
Módulo: ConfigsList.vue 
Propósito: Listagem de opções de configuração (Toggles, Títulos).
Componente puro de interface iOS.
-->
<template>
  <div class="configs-container">
    <ion-list :inset="true">
      <ion-list-header>Configurações Gerais</ion-list-header>
      <ion-item>
        <ion-label>Modo Escuro Permanente</ion-label>
        <ion-toggle slot="end" :checked="true"></ion-toggle>
      </ion-item>
      <ion-item>
        <ion-label>Notificações Push</ion-label>
        <ion-toggle slot="end"></ion-toggle>
      </ion-item>
    </ion-list>

    <ion-list :inset="true">
      <ion-list-header>Parâmetros do Sistema</ion-list-header>
      <ion-item :button="true" @click="$emit('manageWtg')">
        <ion-icon slot="start" :icon="constructOutline" class="param-icon"></ion-icon>
        <ion-label>Elementos WTG</ion-label>
        <ion-note slot="end">Gerenciar</ion-note>
      </ion-item>
      <ion-item :button="true" @click="$emit('manageEmpresas')">
        <ion-icon slot="start" :icon="businessOutline" class="param-icon"></ion-icon>
        <ion-label>Empresas</ion-label>
        <ion-note slot="end">Gerenciar</ion-note>
      </ion-item>
      <ion-item :button="true" @click="$emit('manageRotacoes')">
        <ion-icon slot="start" :icon="repeatOutline" class="param-icon"></ion-icon>
        <ion-label>Rotações</ion-label>
        <ion-note slot="end">Gerenciar</ion-note>
      </ion-item>
    </ion-list>

    <ion-list :inset="true">
      <ion-list-header>Dados da Conta e Backup</ion-list-header>
      <ion-item :button="true" @click="$emit('manageConta')">
        <ion-icon slot="start" :icon="personOutline" class="param-icon"></ion-icon>
        <ion-label>Dados da Conta</ion-label>
        <ion-note slot="end">Gerenciar</ion-note>
      </ion-item>
    </ion-list>

    <ion-list :inset="true">
      <ion-item :button="true">
        <ion-label color="danger">Sair da Conta</ion-label>
      </ion-item>
    </ion-list>
  </div>
</template>

<script setup lang="ts">
import { IonList, IonItem, IonLabel, IonToggle, IonListHeader, IonIcon, IonNote } from '@ionic/vue';
import { constructOutline, businessOutline, repeatOutline, personOutline } from 'ionicons/icons';
</script>

<style scoped>
.configs-container {
  padding-top: 10px;
}

.param-icon {
  font-size: 20px;
  opacity: 0.5;
  margin-right: 8px;
}
</style>
