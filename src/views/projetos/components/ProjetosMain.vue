<!--
  Módulo: ProjetosMain.vue
  Propósito: Componente central da tela de Projetos.
  Orquestra a lista, o modal de edição/criação e toda a lógica de CRUD.
  Renderizado por ProjetosPage.vue.
-->
<template>
  <ProjetosHeader @add="openModal()" />

  <ion-content :fullscreen="true">
    <!-- Pull to Refresh -->
    <PullToRefresh :on-refresh="fetchProjetos" />
    
    <ProjetosList
      :projetos="projetos"
      :loading="loading"
      @edit="openModal"
      @delete="handleDelete"
    />

    <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false">
      <ProjetoModal
        :projeto="selectedProjeto"
        @save="handleSave"
        @cancel="isModalOpen = false"
        @delete="handleDeleteFromModal"
        @autosave="handleAutoSave"
      />
    </ion-modal>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { IonContent, IonModal, toastController, alertController } from '@ionic/vue';
import api from '../../../api/api';

// Componentes do módulo Projetos
import ProjetosHeader from './ProjetosHeader.vue';
import ProjetosList   from './ProjetosList.vue';
import ProjetoModal   from './ProjetoModal.vue';
import PullToRefresh  from '../../../components/PullToRefresh.vue';

// ─── Estado ────────────────────────────────────────────────────────────────────
const projetos        = ref([]);
const loading         = ref(true);
const isModalOpen     = ref(false);
const selectedProjeto = ref<any>(null);
let autoSaveTimeout: any = null;

// ─── Fetch da lista de projetos ────────────────────────────────────────────────
const fetchProjetos = async () => {
  loading.value = true;
  try {
    const res    = await api.get('/projetos');
    projetos.value = res.data;
  } catch {
    showToast('Erro ao carregar projetos', 'danger');
  } finally {
    loading.value = false;
  }
};

// ─── Abrir modal de criação ou edição ─────────────────────────────────────────
const openModal = (projeto: any = null) => {
  selectedProjeto.value = projeto;
  isModalOpen.value     = true;
};

// ─── Salvar (criar ou atualizar) ───────────────────────────────────────────────
const handleSave = async (projetoData: any) => {
  try {
    if (selectedProjeto.value) {
      await api.put(`/projetos/${selectedProjeto.value.uniqueID}`, projetoData);
      showToast('Projeto atualizado!', 'success');
      isModalOpen.value = false;
      fetchProjetos();
    } else {
      const response = await api.post('/projetos', projetoData);
      const newProjeto = response.data;
      
      // Fechar o modal de criação primeiro
      isModalOpen.value = false;
      
      // Mostrar alerta perguntando se deseja editar os status
      const alert = await alertController.create({
        header: 'Status Padrão Criados',
        message: 'Os status padrões (Work 100%, Stand-by 100%, Travel 100%) foram criados. Deseja editar os valores agora?',
        buttons: [
          { 
            text: 'Não', 
            role: 'cancel',
            handler: () => {
              showToast('Projeto criado!', 'success');
              fetchProjetos();
            }
          },
          { 
            text: 'Sim, editar',
            handler: async () => {
              showToast('Projeto criado!', 'success');
              await fetchProjetos();
              // Abrir modal de edição com o projeto recém-criado
              const updatedProjeto = projetos.value.find((p: any) => p.uniqueID === newProjeto.uniqueID);
              if (updatedProjeto) {
                // Pequeno delay para garantir que o modal anterior fechou completamente
                setTimeout(() => {
                  openModal(updatedProjeto);
                }, 300);
              }
            }
          }
        ]
      });
      await alert.present();
    }
  } catch {
    showToast('Erro ao salvar projeto', 'danger');
  }
};

// ─── Auto-save (ao sair do foco no modo edição) ────────────────────────────────
const handleAutoSave = async (projetoData: any) => {
  if (!selectedProjeto.value) return;
  
  // Clear timeout anterior se existir
  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
  }
  
  // Debounce de 1 segundo para evitar múltiplas requisições
  autoSaveTimeout = setTimeout(async () => {
    try {
      await api.put(`/projetos/${selectedProjeto.value.uniqueID}`, projetoData);
      showToast('Salvo automaticamente', 'success');
      fetchProjetos();
    } catch {
      showToast('Erro ao salvar automaticamente', 'danger');
    }
  }, 1000);
};

// ─── Delete acionado pelo modal (fecha primeiro) ───────────────────────────────
const handleDeleteFromModal = (id: number) => {
  isModalOpen.value = false;
  handleDelete(id);
};

// ─── Delete com confirmação via alertController ────────────────────────────────
const handleDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Confirmar Exclusão',
    message: 'Deseja realmente excluir este projeto? Esta ação não pode ser desfeita.',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Excluir',
        role: 'destructive',
        handler: async () => {
          try {
            await api.delete(`/projetos/${id}`);
            showToast('Projeto excluído', 'success');
            fetchProjetos();
          } catch {
            showToast('Erro ao excluir projeto', 'danger');
          }
        }
      }
    ]
  });
  await alert.present();
};

// ─── Toast helper ──────────────────────────────────────────────────────────────
async function showToast(message: string, color: string) {
  const t = await toastController.create({
    message, duration: 2000, color, position: 'bottom', cssClass: 'custom-toast'
  });
  await t.present();
}

onMounted(fetchProjetos);
</script>
