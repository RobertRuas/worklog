<!-- 
  Módulo: RegistrosPage.vue
  Propósito: Orquestradora da tela de Registros. 
  Delega todo o conteúdo e lógica para RegistrosMain.vue.
-->
<template>
  <ion-page>
    <RegistrosMain />
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage } from '@ionic/vue';
import RegistrosMain from './registros/components/RegistrosMain.vue';
</script>
