<!-- 
Módulo: PageHeader.vue 
Propósito: Componente de cabeçalho padronizado para todas as telas da aplicação.
Padrão: Menu sanduíche (esquerda) | Título (centro) | DbStatus + botões opcionais (direita)
Inclui suporte a título grande iOS com efeito de colapso.
-->
<template>
  <ion-header :translucent="true" class="ion-no-border">
    <ion-toolbar>
      <!-- Menu sanduíche - sempre à esquerda -->
      <ion-buttons slot="start">
        <ion-menu-button></ion-menu-button>
      </ion-buttons>

      <!-- Título da página - centro -->
      <ion-title>{{ title }}</ion-title>

      <!-- Botões opcionais + DbStatus - sempre à direita -->
      <ion-buttons slot="end">
        <!-- Slot para botões customizados (ex: adicionar, toggle, etc) -->
        <slot name="actions"></slot>
        
        <!-- Indicador de conexão com banco - sempre presente -->
        <DbStatus />
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <!-- Cabeçalho Secundário para o efeito de Título Grande do iOS -->
  <ion-header collapse="condense" class="ion-no-border">
    <ion-toolbar>
      <ion-title size="large">{{ title }}</ion-title>
    </ion-toolbar>
  </ion-header>
</template>

<script setup lang="ts">
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton 
} from '@ionic/vue';
import DbStatus from './DbStatus.vue';

defineProps<{
  title: string;
}>();
</script>
