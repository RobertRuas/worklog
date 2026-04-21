<!-- 
Módulo: InicioPage.vue 
Propósito: Tela "Início" principal. 
O arquivo agora é puramente um orquestrador de componentes raiz.
-->
<template>
  <ion-page>
    <InicioHeader />
    <ion-content :fullscreen="true">
      <InicioMain />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import InicioHeader from './inicio/components/InicioHeader.vue';
import InicioMain from './inicio/components/InicioMain.vue';
</script>
