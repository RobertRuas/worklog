<!-- 
Módulo: InicioHero.vue 
Propósito: Card de destaque da tela inicial com informações resumidas e acesso rápido.
Mostra data atual, total de registros do dia e atalhos para ações principais.
-->
<template>
  <div class="hero-card">
    <div class="hero-header">
      <div class="hero-date">
        <span class="date-day">{{ dayName }}</span>
        <span class="date-full">{{ fullDate }}</span>
      </div>
      <div class="hero-stats" v-if="props.totalRegistros > 0">
        <span class="stat-number">{{ props.totalRegistros }}</span>
        <span class="stat-label">registro{{ props.totalRegistros > 1 ? 's' : '' }}</span>
      </div>
    </div>
    
    <h2 class="hero-title">Worklog</h2>
    <p class="hero-subtitle">Sistema de gestão de horas para técnicos de campo</p>
    
    <div class="hero-quick-actions">
      <div class="quick-action" @click="$emit('goToRegistros')">
        <ion-icon :icon="timeOutline"></ion-icon>
        <span>Registros</span>
      </div>
      <div class="quick-action" @click="$emit('goToProjetos')">
        <ion-icon :icon="folderOutline"></ion-icon>
        <span>Projetos</span>
      </div>
      <div class="quick-action" @click="$emit('goToConfigs')">
        <ion-icon :icon="settingsOutline"></ion-icon>
        <span>Configs</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonIcon } from '@ionic/vue';
import { timeOutline, folderOutline, settingsOutline } from 'ionicons/icons';

const props = withDefaults(defineProps<{
  totalRegistros?: number;
}>(), {
  totalRegistros: 0
});

defineEmits(['goToRegistros', 'goToProjetos', 'goToConfigs']);

const now = new Date();
const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const dayName = computed(() => dayNames[now.getDay()]);
const fullDate = computed(() => `${now.getDate()} de ${monthNames[now.getMonth()]} de ${now.getFullYear()}`);
</script>

<style scoped>
.hero-card {
  margin: 16px;
  padding: 24px 20px;
  background: linear-gradient(135deg, #007aff 0%, #0056b3 100%);
  border-radius: 20px;
  color: white;
  box-shadow: 0 10px 30px rgba(0, 122, 255, 0.3);
}

.hero-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.hero-date {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.date-day {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.95;
}

.date-full {
  font-size: 13px;
  opacity: 0.8;
}

.hero-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  background: rgba(255, 255, 255, 0.15);
  padding: 8px 12px;
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
}

.stat-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.9;
  margin-top: 2px;
}

.hero-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 6px 0;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 13px;
  opacity: 0.85;
  line-height: 1.4;
  margin: 0 0 24px 0;
}

.hero-quick-actions {
  display: flex;
  gap: 10px;
}

.quick-action {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 8px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  backdrop-filter: blur(10px);
}

.quick-action:active {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(0.98);
}

.quick-action ion-icon {
  font-size: 22px;
  opacity: 0.95;
}

.quick-action span {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.9;
}
</style>
