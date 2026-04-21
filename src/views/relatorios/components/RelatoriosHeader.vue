<!-- 
Módulo: RelatoriosHeader.vue 
Propósito: Cabeçalho do módulo de relatórios usando componente padronizado.
-->
<template>
  <PageHeader title="Relatórios">
    <template #actions>
      <ion-button @click="toggleViewMode">
        <ion-icon slot="icon-only" :icon="viewMode === 'cards' ? listOutline : gridOutline"></ion-icon>
      </ion-button>
    </template>
  </PageHeader>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonButton, IonIcon } from '@ionic/vue';
import { gridOutline, listOutline } from 'ionicons/icons';
import PageHeader from '../../../components/PageHeader.vue';

const viewMode = ref<'cards' | 'list'>('cards');

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'cards' ? 'list' : 'cards';
};

defineExpose({ viewMode });
</script>
