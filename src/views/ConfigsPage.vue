<!-- 
Módulo: ConfigsPage.vue 
Propósito: Tela "Configurações" principal.
Orquestra a exibição de modais para gerenciamento de parâmetros globais.
-->
<template>
  <ion-page>
    <ConfigsHeader />
    <ion-content :fullscreen="true">
      <!-- Pull to Refresh -->
      <PullToRefresh :on-refresh="noopRefresh" />
      
      <ConfigsMain 
        @manageWtg="isWtgModalOpen = true" 
        @manageEmpresas="isEmpresaModalOpen = true"
        @manageRotacoes="isRotacaoModalOpen = true"
        @manageConta="isContaModalOpen = true"
      />

      <!-- Modal: Elementos WTG -->
      <ion-modal :is-open="isWtgModalOpen" @didDismiss="isWtgModalOpen = false">
        <WtgManager @close="isWtgModalOpen = false" />
      </ion-modal>

      <!-- Modal: Empresas -->
      <ion-modal :is-open="isEmpresaModalOpen" @didDismiss="isEmpresaModalOpen = false">
        <EmpresaManager @close="isEmpresaModalOpen = false" />
      </ion-modal>

      <!-- Modal: Rotações -->
      <ion-modal :is-open="isRotacaoModalOpen" @didDismiss="isRotacaoModalOpen = false">
        <RotacaoManager @close="isRotacaoModalOpen = false" />
      </ion-modal>

      <!-- Modal: Dados da Conta -->
      <ion-modal :is-open="isContaModalOpen" @didDismiss="isContaModalOpen = false">
        <ContaManager @close="isContaModalOpen = false" />
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonPage, IonContent, IonModal } from '@ionic/vue';
import ConfigsHeader from './configs/components/ConfigsHeader.vue';
import ConfigsMain from './configs/components/ConfigsMain.vue';
import WtgManager from './configs/components/WtgManager.vue';
import EmpresaManager from './configs/components/EmpresaManager.vue';
import RotacaoManager from './configs/components/RotacaoManager.vue';
import ContaManager from './configs/components/ContaManager.vue';
import PullToRefresh from '../components/PullToRefresh.vue';

const isWtgModalOpen = ref(false);
const isEmpresaModalOpen = ref(false);
const isRotacaoModalOpen = ref(false);
const isContaModalOpen = ref(false);

// No-op para pull-to-refresh (configs não precisa recarregar)
const noopRefresh = async () => {};
</script>
