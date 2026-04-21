<!--
  Módulo: RotacaoManager.vue
  Propósito: Gerenciamento de rotações com geração automática de descrição.
  Lógica: T{ano}R{número} (ex: T26R01, T26R02, T27R01)
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>Gerenciar Rotações</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="$emit('close')">Fechar</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <!-- Feedback Informativo -->
    <div class="info-box">
      <ion-icon :icon="informationCircleOutline" class="info-icon"></ion-icon>
      <div class="info-text">
        <strong>Descrição automática:</strong> As rotações seguem o formato <code>T{ano}R{número}</code>
        <br>Exemplo: <code>T26R01</code> = Temporada 2026, Rotação 01
      </div>
    </div>

    <!-- Lista de Rotações -->
    <div v-if="loading" class="ion-text-center ion-padding">
      <ion-spinner name="crescent"></ion-spinner>
    </div>

    <ion-list v-else :inset="true">
      <ion-item v-for="rotacao in rotacoes" :key="rotacao.uniqueID">
        <ion-label>
          <h3>{{ rotacao.descricao }}</h3>
          <p>{{ formatDate(rotacao.criadoEm) }}</p>
        </ion-label>
        <ion-button slot="end" fill="clear" color="danger" @click="handleDelete(rotacao.uniqueID)">
          <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
        </ion-button>
      </ion-item>

      <ion-item v-if="!rotacoes.length">
        <ion-label class="ion-text-center">
          <p>Nenhuma rotação cadastrada</p>
        </ion-label>
      </ion-item>
    </ion-list>

    <!-- Botão Adicionar -->
    <ion-button expand="block" @click="handleCreate" :disabled="loading">
      <ion-icon slot="start" :icon="addOutline"></ion-icon>
      Criar Nova Rotação
    </ion-button>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonList, IonItem, IonLabel, IonSpinner, IonIcon,
  toastController, alertController
} from '@ionic/vue';
import { addOutline, trashOutline, informationCircleOutline } from 'ionicons/icons';
import api from '../../../api/api';

const rotacoes = ref<any[]>([]);
const loading = ref(false);

const fetchRotacoes = async () => {
  loading.value = true;
  try {
    const res = await api.get('/rotacoes');
    rotacoes.value = res.data;
  } catch (error) {
    showToast('Erro ao carregar rotações', 'danger');
  } finally {
    loading.value = false;
  }
};

const generateDescricao = () => {
  const year = new Date().getFullYear();
  const yearShort = year.toString().slice(-2); // ex: 2026 -> 26
  
  // Contar quantas rotações já existem neste ano
  const rotacoesAnoAtual = rotacoes.value.filter(r => 
    r.descricao?.startsWith(`T${yearShort}`)
  );
  
  const nextNumber = rotacoesAnoAtual.length + 1;
  const formattedNumber = nextNumber.toString().padStart(2, '0'); // ex: 1 -> 01
  
  return `T${yearShort}R${formattedNumber}`;
};

const handleCreate = async () => {
  try {
    const descricao = generateDescricao();
    await api.post('/rotacoes', { descricao });
    showToast('Rotação criada com sucesso!', 'success');
    await fetchRotacoes();
  } catch (error: any) {
    console.error('Erro ao criar rotação:', error);
    showToast(error.response?.data?.error || 'Erro ao criar rotação', 'danger');
  }
};

const handleDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Excluir Rotação',
    message: 'Deseja realmente excluir esta rotação?',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Excluir',
        role: 'destructive',
        handler: async () => {
          try {
            await api.delete(`/rotacoes/${id}`);
            showToast('Rotação excluída', 'success');
            fetchRotacoes();
          } catch (error) {
            showToast('Erro ao excluir rotação', 'danger');
          }
        }
      }
    ]
  });
  await alert.present();
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

async function showToast(message: string, color: string) {
  const t = await toastController.create({
    message, duration: 2000, color, position: 'bottom'
  });
  await t.present();
}

onMounted(fetchRotacoes);

defineEmits(['close']);
</script>

<style scoped>
.info-box {
  display: flex;
  gap: 12px;
  padding: 16px;
  margin-bottom: 20px;
  background: rgba(var(--ion-color-primary-rgb), 0.08);
  border-radius: 12px;
  border-left: 4px solid var(--ion-color-primary);
}

.info-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
  flex-shrink: 0;
}

.info-text {
  font-size: 12px;
  line-height: 1.5;
  color: var(--ion-text-color);
}

.info-text code {
  background: rgba(var(--ion-text-color-rgb), 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
  font-family: monospace;
  font-size: 11px;
}

ion-button {
  margin-top: 20px;
}
</style>
