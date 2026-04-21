<!-- 
Módulo: EmpresaManager.vue 
Propósito: Gestão de Empresas com CRUD visível na lista (ícones diretos).
Interface de alta densidade sem ocultação de ações.
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button @click="$emit('close')">Fechar</ion-button>
      </ion-buttons>
      <ion-title>Empresas</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <!-- Formulário de Adição/Edição -->
    <div class="add-section">
      <ion-list :inset="true" class="ion-no-margin">
        <ion-list-header>
          <ion-label>{{ editingId ? 'Editando Empresa' : 'Nova Empresa' }}</ion-label>
          <ion-button v-if="editingId" size="small" fill="clear" @click="cancelEdit">Cancelar</ion-button>
        </ion-list-header>
        
        <ion-item lines="inset">
          <ion-input 
            v-model="form.nome" 
            placeholder="Nome da Empresa"
          ></ion-input>
        </ion-item>
        <ion-item lines="none">
          <ion-label>Tipo de Contrato</ion-label>
          <ion-segment v-model="form.tipoContrato" mode="ios" class="mini-segment">
            <ion-segment-button value="B2B">B2B</ion-segment-button>
            <ion-segment-button value="Direto">Direto</ion-segment-button>
          </ion-segment>
        </ion-item>
        <ion-button expand="block" fill="clear" size="small" @click="handleSave" :disabled="!form.nome">
          <ion-icon slot="start" :icon="editingId ? saveOutline : addOutline"></ion-icon>
          {{ editingId ? 'Salvar Alterações' : 'Adicionar Empresa' }}
        </ion-button>
      </ion-list>
    </div>

    <div v-if="loading" class="ion-text-center ion-padding">
      <ion-spinner name="crescent"></ion-spinner>
    </div>

    <!-- Listagem com ícones visíveis -->
    <ion-list v-else :inset="true" class="elements-list">
      <ion-item v-for="item in empresas" :key="item.uniqueID">
        <ion-icon slot="start" :icon="businessOutline" class="item-icon"></ion-icon>
        <ion-label>
          <h2>{{ item.nome }}</h2>
          <p>{{ item.tipoContrato || 'N/A' }}</p>
        </ion-label>
        
        <ion-buttons slot="end">
          <ion-button color="primary" @click="startEdit(item)" size="small">
            <ion-icon slot="icon-only" :icon="createOutline" class="action-icon"></ion-icon>
          </ion-button>
          <ion-button color="danger" @click="handleDelete(item.uniqueID)" size="small">
            <ion-icon slot="icon-only" :icon="trashOutline" class="action-icon"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-item>
    </ion-list>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
  IonContent, IonList, IonItem, IonLabel, IonInput, IonIcon,
  IonSpinner, IonSegment, IonSegmentButton, IonListHeader, 
  toastController, alertController 
} from '@ionic/vue';
import { addOutline, saveOutline, trashOutline, businessOutline, createOutline } from 'ionicons/icons';
import api from '../../../api/api';

const emit = defineEmits(['close']);

const empresas = ref<any[]>([]);
const editingId = ref<number | null>(null);
const form = ref({
  nome: '',
  tipoContrato: 'B2B'
});
const loading = ref(false);

const fetchEmpresas = async () => {
  loading.value = true;
  try {
    const response = await api.get('/parametros/empresas');
    empresas.value = response.data;
  } catch (error) {
    showToast('Erro ao carregar empresas', 'danger');
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (!form.value.nome.trim()) return;

  try {
    if (editingId.value) {
      await api.put(`/parametros/empresas/${editingId.value}`, form.value);
      showToast('Empresa atualizada!', 'success');
    } else {
      await api.post('/parametros/empresas', form.value);
      showToast('Empresa adicionada!', 'success');
    }
    resetForm();
    fetchEmpresas();
  } catch (error) {
    showToast('Erro ao salvar', 'danger');
  }
};

const startEdit = (item: any) => {
  editingId.value = item.uniqueID;
  form.value = { 
    nome: item.nome, 
    tipoContrato: item.tipoContrato || 'B2B' 
  };
};

const cancelEdit = () => {
  resetForm();
};

const resetForm = () => {
  editingId.value = null;
  form.value = { nome: '', tipoContrato: 'B2B' };
};

const handleDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Confirmar Exclusão',
    message: 'Deseja realmente excluir esta empresa?',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { 
        text: 'Excluir', 
        role: 'destructive',
        handler: async () => {
          try {
            await api.delete(`/parametros/empresas/${id}`);
            fetchEmpresas();
            showToast('Empresa removida', 'success');
          } catch (error) {
            showToast('Erro ao remover', 'danger');
          }
        }
      }
    ]
  });

  await alert.present();
};

async function showToast(message: string, color: string) {
  const toast = await toastController.create({
    message, duration: 2000, color, position: 'bottom', cssClass: 'custom-toast'
  });
  await toast.present();
}

onMounted(fetchEmpresas);
</script>

<style scoped>
.add-section {
  margin-bottom: 24px;
}

.mini-segment {
  width: 140px;
  --background: rgba(var(--ion-text-color-rgb), 0.05);
}

.item-icon {
  font-size: 18px;
  opacity: 0.4;
  margin-right: 12px;
}

.action-icon {
  font-size: 16px;
  opacity: 0.7;
}

h2 {
  font-weight: 700;
  font-size: 13px;
}

p {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.5;
  margin-top: 2px;
}

.elements-list {
  margin-top: 0;
}
</style>
