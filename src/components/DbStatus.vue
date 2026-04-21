<!-- 
Módulo: DbStatus.vue 
Propósito: Indicador visual de conexão com o banco de dados.
Exibe um ícone no topo direito informando o estado da conexão via Backend.
-->
<template>
  <div class="db-status-badge" :class="statusClass" @click="checkConnection">
    <div class="status-dot"></div>
    <span class="status-text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';

const connectionStatus = ref<'online' | 'offline' | 'checking'>('checking');
let intervalId: any = null;

const statusText = computed(() => {
  if (connectionStatus.value === 'online') return 'DB';
  if (connectionStatus.value === 'offline') return 'OFF';
  return '...';
});

const statusClass = computed(() => ({
  'status-online': connectionStatus.value === 'online',
  'status-offline': connectionStatus.value === 'offline',
  'status-checking': connectionStatus.value === 'checking'
}));

const checkConnection = async () => {
  try {
    const response = await fetch(`http://${window.location.hostname}:3333/health`);
    const data = await response.json();
    
    if (data.database === 'connected') {
      connectionStatus.value = 'online';
    } else {
      connectionStatus.value = 'offline';
    }
  } catch (error) {
    connectionStatus.value = 'offline';
  }
};

onMounted(() => {
  checkConnection();
  // Polling profissional a cada 10 segundos
  intervalId = setInterval(checkConnection, 10000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>

<style scoped>
.db-status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #666;
}

.status-text {
  color: #fff;
  opacity: 0.8;
}

/* Estado Conectado */
.status-online {
  background: rgba(45, 211, 111, 0.1);
  border: 1px solid rgba(45, 211, 111, 0.2);
}
.status-online .status-dot {
  background: #2dd36f;
  box-shadow: 0 0 8px #2dd36f;
}

/* Estado Desconectado */
.status-offline {
  background: rgba(eb, 68, 68, 0.1);
  border: 1px solid rgba(eb, 68, 68, 0.2);
}
.status-offline .status-dot {
  background: #eb4468;
  box-shadow: 0 0 8px #eb4468;
}

/* Verificando */
.status-checking .status-dot {
  animation: pulse 1s infinite alternate;
}

@keyframes pulse {
  from { opacity: 0.3; }
  to { opacity: 1; }
}
</style>
