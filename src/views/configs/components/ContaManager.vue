<!--
  Módulo: ContaManager.vue
  Propósito: Gerenciamento de dados da conta e backup
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>Dados da Conta</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="$emit('close')">Fechar</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <ion-list :inset="true">
      <ion-list-header>Backup e Exportação</ion-list-header>
      
      <ion-item>
        <ion-icon slot="start" :icon="downloadOutline" class="action-icon"></ion-icon>
        <ion-label>
          <h3>Exportar Dados</h3>
          <p>Baixar seus dados em formato CSV ou PDF</p>
        </ion-label>
        <ion-badge slot="end" color="medium">Em breve</ion-badge>
      </ion-item>
    </ion-list>

    <ion-list :inset="true">
      <ion-list-header>Gerenciamento de Conta</ion-list-header>
      
      <ion-item :button="true" @click="handleRestaurarPadrao">
        <ion-icon slot="start" :icon="refreshOutline" class="action-icon"></ion-icon>
        <ion-label>
          <h3>Restaurar Padrão</h3>
          <p>Recriar perfil padrão do usuário</p>
        </ion-label>
      </ion-item>
    </ion-list>

    <div class="warning-box">
      <ion-icon :icon="warningOutline" class="warning-icon"></ion-icon>
      <p class="warning-text">
        <strong>Atenção:</strong> A exclusão da conta é irreversível e removerá todos os seus dados permanentemente.
      </p>
    </div>

    <!-- Opção discreta no final -->
    <div class="delete-account-section">
      <ion-button fill="clear" size="small" color="danger" @click="showDeleteModal = true">
        Excluir conta permanentemente
      </ion-button>
    </div>

    <!-- Modal de Confirmação de Exclusão -->
    <ion-modal :is-open="showDeleteModal" @didDismiss="showDeleteModal = false">
      <ion-header>
        <ion-toolbar>
          <ion-title>Excluir Conta</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="showDeleteModal = false">Cancelar</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div class="delete-modal-content">
          <ion-icon :icon="warningOutline" class="delete-modal-icon"></ion-icon>
          
          <h2>Esta ação é irreversível</h2>
          
          <p class="delete-modal-text">Todos os dados serão removidos permanentemente:</p>
          
          <ul class="delete-list">
            <li>Sua conta de usuário</li>
            <li>Todos os registros</li>
            <li>Todos os projetos</li>
            <li>Empresas, elementos WTG e rotações</li>
          </ul>

          <ion-item class="confirm-input-item">
            <ion-input 
              v-model="confirmText" 
              placeholder="Digite: excluir a minha conta"
              label="Confirmação"
              label-placement="stacked"
            ></ion-input>
          </ion-item>

          <ion-button 
            expand="block" 
            color="danger"
            :disabled="confirmText !== 'excluir a minha conta'"
            @click="excluirContaDefinitivamente"
            class="delete-confirm-btn"
          >
            Excluir Minha Conta
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>
  </ion-content>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonList, IonItem, IonLabel, IonIcon, IonBadge, IonModal, IonInput,
  toastController, alertController
} from '@ionic/vue';
import { 
  downloadOutline, trashOutline, refreshOutline, warningOutline 
} from 'ionicons/icons';
import api from '../../../api/api';

const showDeleteModal = ref(false);
const confirmText = ref('');

const handleExcluirConta = async () => {
  showDeleteModal.value = true;
};

const excluirContaDefinitivamente = async () => {
  if (confirmText.value !== 'excluir a minha conta') {
    showToast('Texto de confirmação incorreto', 'warning');
    return;
  }

  try {
    // TODO: Implementar endpoint de exclusão de conta
    await api.delete('/usuarios/conta');
    showToast('Conta excluída com sucesso', 'success');
    showDeleteModal.value = false;
    // Redirecionar para login
    window.location.href = '/login';
  } catch (error) {
    showToast('Erro ao excluir conta', 'danger');
  }
};

const handleRestaurarPadrao = async () => {
  const alert = await alertController.create({
    header: 'Restaurar Padrão',
    message: 'Deseja recriar o perfil padrão do usuário? Isso não excluirá seus dados existentes.',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Restaurar',
        handler: async () => {
          try {
            // TODO: Implementar endpoint de restauração de perfil padrão
            showToast('Perfil padrão restaurado', 'success');
          } catch (error) {
            showToast('Erro ao restaurar perfil', 'danger');
          }
        }
      }
    ]
  });
  await alert.present();
};

async function showToast(message: string, color: string) {
  const t = await toastController.create({
    message, duration: 2500, color, position: 'bottom'
  });
  await t.present();
}

defineEmits(['close']);
</script>

<style scoped>
.action-icon {
  color: var(--ion-color-primary);
}

.warning-box {
  display: flex;
  gap: 12px;
  padding: 16px;
  margin: 20px 16px;
  background: rgba(var(--ion-color-warning-rgb), 0.1);
  border-radius: 12px;
  border-left: 4px solid var(--ion-color-warning);
}

.warning-icon {
  font-size: 24px;
  color: var(--ion-color-warning);
  flex-shrink: 0;
  margin-top: 2px;
}

.warning-text {
  font-size: 12px;
  line-height: 1.5;
  color: var(--ion-text-color);
  margin: 0;
}

.delete-account-section {
  text-align: center;
  padding: 30px 16px 20px;
  border-top: 1px solid var(--ion-border-color);
  margin-top: 20px;
}

.delete-account-section ion-button {
  --color: var(--ion-color-danger);
  font-size: 12px;
  text-transform: none;
  letter-spacing: 0.3px;
}

.delete-modal-content {
  padding: 20px;
  text-align: center;
}

.delete-modal-icon {
  font-size: 64px;
  color: var(--ion-color-danger);
  margin-bottom: 20px;
}

.delete-modal-content h2 {
  color: var(--ion-color-danger);
  margin-bottom: 15px;
}

.delete-modal-text {
  margin-bottom: 15px;
  color: var(--ion-text-color);
}

.delete-list {
  text-align: left;
  margin: 20px 0;
  padding-left: 20px;
  color: var(--ion-text-color);
}

.delete-list li {
  margin-bottom: 8px;
}

.confirm-input-item {
  margin: 20px 0;
  --background: rgba(var(--ion-color-danger-rgb), 0.05);
  --border-radius: 8px;
}

.delete-confirm-btn {
  margin-top: 20px;
}

ion-badge {
  font-size: 11px;
}
</style>
