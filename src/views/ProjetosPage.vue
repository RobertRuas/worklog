<!-- 
  Módulo: ProjetosPage.vue
  Propósito: Orquestradora da tela de Projetos.
  Delega todo o conteúdo e lógica para ProjetosMain.vue.
-->
<template>
  <ion-page>
    <ProjetosMain />
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage } from '@ionic/vue';
import ProjetosMain from './projetos/components/ProjetosMain.vue';
</script>
