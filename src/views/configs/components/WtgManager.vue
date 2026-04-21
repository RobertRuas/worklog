<!-- 
Módulo: WtgManager.vue 
Propósito: Gestão de Elementos WTG (Parâmetros).
Suporte a CRUD completo com ícones visíveis na lista.
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button @click="$emit('close')">Fechar</ion-button>
      </ion-buttons>
      <ion-title>Elementos WTG</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <div class="add-section">
      <ion-list :inset="true" class="ion-no-margin">
        <ion-list-header>
          <ion-label>{{ editingId ? 'Editando Elemento' : 'Novo Elemento' }}</ion-label>
          <ion-button v-if="editingId" size="small" fill="clear" @click="cancelEdit">Cancelar</ion-button>
        </ion-list-header>

        <ion-item class="ion-no-margin" lines="none">
          <ion-input 
            v-model="form.descricao" 
            placeholder="Descrição do elemento"
            @keyup.enter="handleSave"
          ></ion-input>
          <ion-button slot="end" fill="clear" @click="handleSave" :disabled="!form.descricao">
            <ion-icon slot="icon-only" :icon="editingId ? saveOutline : addOutline"></ion-icon>
          </ion-button>
        </ion-item>
      </ion-list>
    </div>

    <div v-if="loading" class="ion-text-center ion-padding">
      <ion-spinner name="crescent"></ion-spinner>
    </div>

    <!-- Listagem com ícones visíveis -->
    <ion-list v-else :inset="true" class="elements-list">
      <ion-item v-for="item in elements" :key="item.uniqueID">
        <ion-icon slot="start" :icon="constructOutline" class="item-icon"></ion-icon>
        <ion-label>
          <h2 class="element-name">{{ item.descricao }}</h2>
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
  IonSpinner, IonListHeader, toastController, alertController 
} from '@ionic/vue';
import { addOutline, saveOutline, trashOutline, constructOutline, createOutline } from 'ionicons/icons';
import api from '../../../api/api';

const emit = defineEmits(['close']);

const elements = ref<any[]>([]);
const editingId = ref<number | null>(null);
const form = ref({
  descricao: ''
});
const loading = ref(false);

const fetchElements = async () => {
  loading.value = true;
  try {
    const response = await api.get('/parametros/wtg');
    elements.value = response.data;
  } catch (error) {
    showToast('Erro ao carregar elementos', 'danger');
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (!form.value.descricao.trim()) return;

  try {
    if (editingId.value) {
      await api.put(`/parametros/wtg/${editingId.value}`, form.value);
      showToast('Elemento atualizado!', 'success');
    } else {
      await api.post('/parametros/wtg', form.value);
      showToast('Elemento adicionado!', 'success');
    }
    resetForm();
    fetchElements();
  } catch (error) {
    showToast('Erro ao salvar', 'danger');
  }
};

const startEdit = (item: any) => {
  editingId.value = item.uniqueID;
  form.value = { 
    descricao: item.descricao
  };
};

const cancelEdit = () => {
  resetForm();
};

const resetForm = () => {
  editingId.value = null;
  form.value = { descricao: '' };
};

const handleDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Confirmar Exclusão',
    message: 'Deseja realmente excluir este elemento?',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { 
        text: 'Excluir', 
        role: 'destructive',
        handler: async () => {
          try {
            await api.delete(`/parametros/wtg/${id}`);
            fetchElements();
            showToast('Elemento removido', 'success');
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

onMounted(fetchElements);
</script>

<style scoped>
.add-section {
  margin-bottom: 20px;
}

.item-icon {
  font-size: 16px;
  opacity: 0.4;
  margin-right: 12px;
}

.action-icon {
  font-size: 16px;
  opacity: 0.7;
}

.element-name {
  font-size: 13px;
  font-weight: 600;
}

.elements-list {
  margin-top: 0;
}
</style>
