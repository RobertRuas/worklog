<!--
  Módulo: PullToRefresh.vue
  Propósito: Componente reutilizável de pull-to-refresh nativo do Ionic.
  Uso: Envolver conteúdo do ion-content com este componente.
-->
<template>
  <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
    <ion-refresher-content
      :pulling-text="'Arraste para atualizar...'"
      :refreshing-text="'Atualizando...'"
    ></ion-refresher-content>
  </ion-refresher>
</template>

<script setup lang="ts">
import { IonRefresher, IonRefresherContent } from '@ionic/vue';
import type { RefresherEventDetail } from '@ionic/vue';

const props = defineProps<{
  onRefresh: () => Promise<void>;
}>();

const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
  try {
    await props.onRefresh();
  } finally {
    // Finalizar animação de refresh
    (event.target as HTMLIonRefresherElement).complete();
  }
};
</script>
