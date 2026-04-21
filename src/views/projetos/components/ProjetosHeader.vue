<!-- 
Módulo: ProjetosHeader.vue 
Propósito: Cabeçalho do módulo de projetos usando componente padronizado.
-->
<template>
  <PageHeader title="Projetos">
    <template #actions>
      <ion-button @click="$emit('add')">
        <ion-icon slot="icon-only" :icon="addOutline"></ion-icon>
      </ion-button>
    </template>
  </PageHeader>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue';
import { addOutline } from 'ionicons/icons';
import PageHeader from '../../../components/PageHeader.vue';

defineEmits(['add']);
</script>
