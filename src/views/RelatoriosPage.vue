<!-- 
  Módulo: RelatoriosPage.vue
  Propósito: Orquestradora da tela de Relatórios.
  Delega todo o conteúdo e lógica para RelatoriosMain.vue.
-->
<template>
  <ion-page>
    <RelatoriosMain />
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage } from '@ionic/vue';
import RelatoriosMain from './relatorios/components/RelatoriosMain.vue';
</script>
