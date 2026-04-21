<!-- 
Módulo: ProjetoModal.vue 
Propósito: Formulário ultra-completo de Projetos.
Inclui: Funções padronizadas, Escopos com valores, URLs e Gestão de Anexos.
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button @click="$emit('cancel')">Cancelar</ion-button>
      </ion-buttons>
      <ion-title>{{ projeto ? 'Editar Projeto' : 'Novo Projeto' }}</ion-title>
      <ion-buttons slot="end">
        <ion-button :strong="true" @click="handleSave">Salvar</ion-button>
      </ion-buttons>
    </ion-toolbar>
    <ion-toolbar>
      <ion-segment v-model="activeSegment" mode="ios">
        <ion-segment-button value="geral">Geral</ion-segment-button>
        <ion-segment-button value="config">Estrutura</ion-segment-button>
        <ion-segment-button value="extra">Extras</ion-segment-button>
      </ion-segment>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <!-- SEÇÃO GERAL -->
    <div v-show="activeSegment === 'geral'">
      <ion-list :inset="true" class="ion-no-margin">
        <ion-item>
          <ion-label position="stacked">Nome do Projeto</ion-label>
          <ion-input 
            v-model="form.nome" 
            placeholder="Ex: Parque Eólico Santa Rosa"
            @ionBlur="autoSave"
          ></ion-input>
        </ion-item>
        <ion-item>
          <ion-label position="stacked">País</ion-label>
          <ion-select v-model="selectedCountryName" @ionChange="onCountryChange">
            <ion-select-option v-for="country in COUNTRIES" :key="country.code" :value="country.name">
              {{ country.flag }} {{ country.name }}
            </ion-select-option>
          </ion-select>
        </ion-item>
      </ion-list>

      <ion-list v-if="projeto" :inset="true" class="delete-section">
        <ion-item button lines="none" :detail="false" @click="handleDelete" class="delete-item">
          <ion-icon slot="start" :icon="trashOutline" color="danger"></ion-icon>
          <ion-label color="danger">Excluir Projeto</ion-label>
        </ion-item>
      </ion-list>
    </div>

    <!-- SEÇÃO ESTRUTURA -->
    <div v-show="activeSegment === 'config'">
      
      <!-- FUNÇÕES (Com Valor Adicional) -->
      <ion-list :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Funções (Padronizadas)</ion-label>
          <ion-button size="small" fill="clear" @click="addItem('projetoFuncoes')">
            <ion-icon slot="icon-only" :icon="addCircleOutline"></ion-icon>
          </ion-button>
        </ion-list-header>
        
        <div v-for="(item, index) in form.projetoFuncoes" :key="index" class="scope-row-container">
          <ion-row class="ion-align-items-center">
            <ion-col size="7">
              <ion-item lines="none" class="minimal-item">
                <ion-select v-model="form.projetoFuncoes[index].descricao" placeholder="Selecione a Função" interface="popover">
                  <ion-select-option value="Team Leader">Team Leader</ion-select-option>
                  <ion-select-option value="Tecnico">Técnico</ion-select-option>
                </ion-select>
              </ion-item>
            </ion-col>
            <ion-col size="3.5">
              <ion-item lines="none" class="minimal-item value-item">
                <ion-label slot="start" class="val-prefix">€</ion-label>
                <ion-input 
                  v-model="form.projetoFuncoes[index].valorHora"
                  placeholder="0.00"
                  class="ion-text-end numeric-input"
                  type="text"
                  inputmode="decimal"
                  @ionInput="handleNumericInput($event, form.projetoFuncoes[index], 'valorHora')"
                  @ionFocus="selectInputText($event)"
                  @ionBlur="autoSave"
                ></ion-input>
              </ion-item>
            </ion-col>
            <ion-col size="1.5" class="ion-text-center">
              <ion-button fill="clear" color="danger" @click="removeItem('projetoFuncoes', index)">
                <ion-icon slot="icon-only" :icon="removeCircleOutline"></ion-icon>
              </ion-button>
            </ion-col>
          </ion-row>
        </div>
      </ion-list>

      <!-- ESCOPOS (Com Valor Adicional) -->
      <ion-list :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Escopos e Taxas Extras</ion-label>
          <ion-button size="small" fill="clear" @click="addItem('projetoEscopos')">
            <ion-icon slot="icon-only" :icon="addCircleOutline"></ion-icon>
          </ion-button>
        </ion-list-header>
        
        <div v-for="(item, index) in form.projetoEscopos" :key="index" class="scope-row-container">
          <ion-row class="ion-align-items-center">
            <ion-col size="7">
              <ion-item lines="none" class="minimal-item">
                <ion-input v-model="form.projetoEscopos[index].descricao" placeholder="Descrição do Escopo"></ion-input>
              </ion-item>
            </ion-col>
            <ion-col size="3.5">
              <ion-item lines="none" class="minimal-item value-item">
                <ion-label slot="start" class="val-prefix">€</ion-label>
                <ion-input 
                  v-model="form.projetoEscopos[index].valorAdd" 
                  placeholder="0.00"
                  class="ion-text-end numeric-input"
                  type="text"
                  inputmode="decimal"
                  @ionInput="handleNumericInput($event, form.projetoEscopos[index], 'valorAdd')"
                  @ionFocus="selectInputText($event)"
                  @ionBlur="autoSave"
                ></ion-input>
              </ion-item>
            </ion-col>
            <ion-col size="1.5" class="ion-text-center">
              <ion-button fill="clear" color="danger" @click="removeItem('projetoEscopos', index)">
                <ion-icon slot="icon-only" :icon="removeCircleOutline"></ion-icon>
              </ion-button>
            </ion-col>
          </ion-row>
        </div>
      </ion-list>

      <!-- TURBINAS -->
      <ion-list :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Turbinas</ion-label>
          <ion-button size="small" fill="clear" @click="addItem('projetoTurbinas')">
            <ion-icon slot="icon-only" :icon="addCircleOutline"></ion-icon>
          </ion-button>
        </ion-list-header>
        <ion-item v-for="(item, index) in form.projetoTurbinas" :key="index">
          <ion-input 
            v-model="form.projetoTurbinas[index].descricao" 
            placeholder="Modelo da Turbina"
            @ionBlur="autoSave"
          ></ion-input>
          <ion-button slot="end" fill="clear" color="danger" @click="removeItem('projetoTurbinas', index)">
            <ion-icon slot="icon-only" :icon="removeCircleOutline"></ion-icon>
          </ion-button>
        </ion-item>
      </ion-list>

      <!-- STATUS (Apenas no modo edição) -->
      <ion-list v-if="projeto" :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Status do Projeto (% Valor) - {{ form.projetoStatus.length }} status</ion-label>
          <ion-button size="small" fill="clear" @click="addItem('projetoStatus')">
            <ion-icon slot="icon-only" :icon="addCircleOutline"></ion-icon>
          </ion-button>
        </ion-list-header>

        <div v-if="form.projetoStatus.length === 0" class="ion-padding">
          <ion-text color="medium">
            <p class="ion-text-center">Nenhum status cadastrado. Clique no + para adicionar.</p>
          </ion-text>
        </div>

        <div v-for="(item, index) in form.projetoStatus" :key="index" class="scope-row-container">
          <ion-row class="ion-align-items-center">
            <ion-col size="7">
              <ion-item lines="none" class="minimal-item">
                <ion-input 
                  v-model="form.projetoStatus[index].descricao" 
                  placeholder="Ex: Work"
                  @ionBlur="autoSave"
                ></ion-input>
              </ion-item>
            </ion-col>
            <ion-col size="3.5">
              <ion-item lines="none" class="minimal-item value-item">
                <ion-label slot="start" class="val-prefix">%</ion-label>
                <ion-input 
                  v-model="form.projetoStatus[index].valor" 
                  placeholder="0"
                  class="ion-text-end numeric-input"
                  type="text"
                  inputmode="decimal"
                  @ionInput="handleNumericInput($event, form.projetoStatus[index], 'valor')"
                  @ionFocus="selectInputText($event)"
                  @ionBlur="autoSave"
                ></ion-input>
              </ion-item>
            </ion-col>
            <ion-col size="1.5" class="ion-text-center">
              <ion-button fill="clear" color="danger" @click="removeItem('projetoStatus', index)">
                <ion-icon slot="icon-only" :icon="removeCircleOutline"></ion-icon>
              </ion-button>
            </ion-col>
          </ion-row>
        </div>
      </ion-list>
    </div>

    <!-- SEÇÃO EXTRAS (URLs e Anexos) -->
    <div v-show="activeSegment === 'extra'">
      <!-- URLs -->
      <ion-list :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Links Úteis (Opcional)</ion-label>
          <ion-button size="small" fill="clear" @click="addItem('projetoUrls')">
            <ion-icon slot="icon-only" :icon="linkOutline"></ion-icon>
          </ion-button>
        </ion-list-header>
        <div v-for="(item, index) in form.projetoUrls" :key="index" class="url-item">
          <ion-item lines="inset">
            <ion-input v-model="form.projetoUrls[index].descricao" placeholder="Nome do Link"></ion-input>
          </ion-item>
          <ion-item lines="none">
            <ion-input v-model="form.projetoUrls[index].url" placeholder="https://..."></ion-input>
            <ion-button slot="end" fill="clear" color="danger" @click="removeItem('projetoUrls', index)">
              <ion-icon slot="icon-only" :icon="removeCircleOutline"></ion-icon>
            </ion-button>
          </ion-item>
        </div>
      </ion-list>

      <!-- SIMULAÇÃO DE ANEXOS -->
      <ion-list :inset="true" class="config-list">
        <ion-list-header>
          <ion-label>Anexos (PDF, Imagens)</ion-label>
        </ion-list-header>
        <ion-item button @click="showToast('Upload de arquivos será implementado em breve', 'medium')">
          <ion-icon slot="start" :icon="documentAttachOutline"></ion-icon>
          <ion-label>Adicionar Documento</ion-label>
          <ion-note slot="end">Opcional</ion-note>
        </ion-item>
      </ion-list>
    </div>

    <!-- FEEDBACK INFORMATIVO FINAL -->
    <div class="project-info-footer">
      <ion-icon :icon="helpCircleOutline"></ion-icon>
      <div class="info-text">
        <h3>Configuração do Ecossistema</h3>
        <p>
          Este formulário define a inteligência por trás dos seus registros. 
          As <strong>Funções</strong> e <strong>Escopos</strong> determinam as taxas aplicadas, 
          enquanto os <strong>Status</strong> padrões (Work, Stand-by, Travel) são criados automaticamente 
          e podem ser editados após a criação do projeto.
          Certifique-se de que a estrutura esteja correta para garantir a precisão dos relatórios mensais.
        </p>
      </div>
    </div>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
  IonContent, IonList, IonItem, IonLabel, IonInput, IonSelect, IonSelectOption,
  IonSegment, IonSegmentButton, IonListHeader, IonIcon, IonNote, 
  IonGrid, IonRow, IonCol, toastController, alertController 
} from '@ionic/vue';
import { 
  addCircleOutline, removeCircleOutline, linkOutline, documentAttachOutline, trashOutline, helpCircleOutline 
} from 'ionicons/icons';
import { COUNTRIES } from '../../../resources/countries';

const props = defineProps<{
  projeto?: any;
}>();

const emit = defineEmits(['save', 'cancel', 'delete', 'autosave']);

const activeSegment = ref('geral');

const form = ref({
  nome: '',
  pais: 'Portugal',
  flag: '🇵🇹',
  projetoFuncoes: [{ descricao: 'Tecnico', valorHora: 0 }],
  projetoEscopos: [{ descricao: '', valorAdd: 0 }],
  projetoTurbinas: [{ descricao: '' }],
  projetoStatus: [] as any[],
  projetoUrls: [] as any[]
});

const selectedCountryName = ref('Portugal');

onMounted(() => {
  loadProjetoData();
});

// Observar mudanças no projeto para recarregar dados quando o modal for reaberto
watch(() => props.projeto, () => {
  loadProjetoData();
}, { deep: true });

const loadProjetoData = () => {
  if (props.projeto) {
    console.log('📦 Carregando dados do projeto:', props.projeto);
    console.log('📊 Status do projeto:', props.projeto.projetoStatus);
    
    form.value = { 
      ...props.projeto,
      projetoFuncoes: props.projeto.projetoFuncoes?.length 
        ? props.projeto.projetoFuncoes.map((f: any) => ({ ...f, valorHora: Number(f.valorHora) || 0 }))
        : [{ descricao: 'Tecnico', valorHora: 0 }],
      projetoEscopos: props.projeto.projetoEscopos?.map((e: any) => ({ ...e, valorAdd: Number(e.valorAdd) })) || [{ descricao: '', valorAdd: 0 }],
      projetoTurbinas: props.projeto.projetoTurbinas?.length ? [...props.projeto.projetoTurbinas] : [{ descricao: '' }],
      projetoStatus: props.projeto.projetoStatus?.length 
        ? props.projeto.projetoStatus.map((s: any) => ({ ...s, valor: Number(s.taxaEmPercent) || 0 }))
        : [],
      projetoUrls: props.projeto.projetoUrls || []
    };
    selectedCountryName.value = props.projeto.pais || 'Portugal';
    
    console.log('✅ Form carregado:', form.value);
    console.log('✅ Status no form:', form.value.projetoStatus);
  } else {
    // Resetar form para novo projeto
    form.value = {
      nome: '',
      pais: 'Portugal',
      flag: '🇵🇹',
      projetoFuncoes: [{ descricao: 'Tecnico', valorHora: 0 }],
      projetoEscopos: [{ descricao: '', valorAdd: 0 }],
      projetoTurbinas: [{ descricao: '' }],
      projetoStatus: [],
      projetoUrls: []
    };
    selectedCountryName.value = 'Portugal';
  }
};

const addItem = (type: string) => {
  if (type === 'projetoUrls') {
    form.value.projetoUrls.push({ descricao: '', url: '' });
    return;
  }
  if (type === 'projetoStatus') {
    form.value.projetoStatus.push({ descricao: '', valor: 0 });
    return;
  }
  if (type === 'projetoFuncoes') {
    form.value.projetoFuncoes.push({ descricao: '', valorHora: 0 });
    return;
  }
  const defaultObj = type === 'projetoEscopos' ? { descricao: '', valorAdd: 0 } : { descricao: '' };
  (form.value as any)[type].push(defaultObj);
};

const removeItem = (type: string, index: number) => {
  const list = (form.value as any)[type];
  if (type === 'projetoUrls' || type === 'projetoStatus' || list.length > 1) {
    list.splice(index, 1);
  }
};

const onCountryChange = (ev: any) => {
  const country = COUNTRIES.find(c => c.name === ev.detail.value);
  if (country) {
    form.value.pais = country.name;
    form.value.flag = country.flag;
  }
};

// Função para validar input numérico (apenas números e ponto/vírgula)
const handleNumericInput = (event: any, obj: any, field: string) => {
  const value = event.detail.value;
  // Permitir apenas números, ponto e vírgula
  const sanitized = value.replace(/[^0-9.,]/g, '');
  // Substituir vírgula por ponto para padronização
  const normalized = sanitized.replace(',', '.');
  obj[field] = normalized;
};

// Função para selecionar texto automaticamente ao focar
const selectInputText = (event: any) => {
  setTimeout(() => {
    const input = event.target;
    if (input && input.querySelector) {
      const nativeInput = input.querySelector('input') || input.shadowRoot?.querySelector('input');
      if (nativeInput) {
        nativeInput.select();
      }
    }
  }, 10);
};

// Função para auto-save no modo edição
const autoSave = async () => {
  if (!props.projeto) return; // Só faz auto-save no modo edição
  
  try {
    const payload = {
      ...form.value,
      projetoFuncoes: form.value.projetoFuncoes.filter(f => f.descricao && f.descricao.trim() !== '').map(f => ({
        ...f, valorHora: parseFloat(String(f.valorHora)) || 0
      })),
      projetoEscopos: form.value.projetoEscopos.filter(e => e.descricao && e.descricao.trim() !== '').map(e => ({
        ...e, valorAdd: parseFloat(String(e.valorAdd)) || 0
      })),
      projetoTurbinas: form.value.projetoTurbinas.filter(t => t.descricao && t.descricao.trim() !== ''),
      projetoStatus: form.value.projetoStatus.filter(s => s.descricao && s.descricao.trim() !== '').map(s => ({
        ...s, valor: parseFloat(String(s.valor)) || 0
      })),
      projetoUrls: form.value.projetoUrls.filter(u => u.url && u.url.trim() !== '')
    };
    
    emit('autosave', payload);
  } catch (error) {
    console.error('Erro no auto-save:', error);
  }
};

const handleSave = async () => {
  // Validação 1: Nome do projeto
  if (!form.value.nome || form.value.nome.trim() === '') {
    showToast('O nome do projeto é obrigatório', 'warning');
    activeSegment.value = 'geral';
    return;
  }

  // Validação 2: Pelo menos uma função válida com valor
  const hasValidFuncao = form.value.projetoFuncoes.some(f => 
    f.descricao && f.descricao.trim() !== '' && f.valorHora !== null && f.valorHora !== undefined
  );
  if (!hasValidFuncao) {
    showToast('Adicione pelo menos uma Função com valor', 'warning');
    activeSegment.value = 'config';
    return;
  }

  // Validação 3: Pelo menos um escopo válido
  const hasValidEscopo = form.value.projetoEscopos.some(e => e.descricao && e.descricao.trim() !== '');
  if (!hasValidEscopo) {
    showToast('Adicione pelo menos um Escopo com descrição', 'warning');
    activeSegment.value = 'config';
    return;
  }

  // Validação 4: Pelo menos uma turbina válida
  const hasValidTurbina = form.value.projetoTurbinas.some(t => t.descricao && t.descricao.trim() !== '');
  if (!hasValidTurbina) {
    showToast('Adicione pelo menos um modelo de Turbina', 'warning');
    activeSegment.value = 'config';
    return;
  }

  // Validação 5: Se estiver no modo edição, deve ter pelo menos um status
  if (props.projeto) {
    const hasValidStatus = form.value.projetoStatus.some(s => s.descricao && s.descricao.trim() !== '');
    if (!hasValidStatus) {
      showToast('Adicione pelo menos um Status com descrição', 'warning');
      activeSegment.value = 'config';
      return;
    }
  }

  // Sanitização e formatação de números
  const payload = {
    ...form.value,
    projetoFuncoes: form.value.projetoFuncoes.filter(f => f.descricao && f.descricao.trim() !== '').map(f => ({
      ...f, valorHora: parseFloat(String(f.valorHora)) || 0
    })),
    projetoEscopos: form.value.projetoEscopos.filter(e => e.descricao && e.descricao.trim() !== '').map(e => ({
      ...e, valorAdd: parseFloat(String(e.valorAdd)) || 0
    })),
    projetoTurbinas: form.value.projetoTurbinas.filter(t => t.descricao && t.descricao.trim() !== ''),
    projetoStatus: form.value.projetoStatus.filter(s => s.descricao && s.descricao.trim() !== '').map(s => ({
      ...s, valor: parseFloat(String(s.valor)) || 0
    })),
    projetoUrls: form.value.projetoUrls.filter(u => u.url && u.url.trim() !== '')
  };

  // Se passou por todas as validações, salva
  emit('save', payload);
};

const handleDelete = async () => {
  const alert = await alertController.create({
    header: 'Excluir Projeto',
    message: 'Deseja realmente excluir este projeto? Esta ação não pode ser desfeita.',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { 
        text: 'Excluir', 
        role: 'destructive',
        handler: () => {
          emit('delete', props.projeto.uniqueID);
        }
      }
    ]
  });
  await alert.present();
};

async function showToast(message: string, color: string) {
  const toast = await toastController.create({
    message, duration: 3000, color, position: 'bottom', cssClass: 'custom-toast'
  });
  await toast.present();
}
</script>

<style scoped>
.config-list {
  margin-top: 16px;
  background: rgba(var(--ion-color-primary-rgb), 0.03);
  border-radius: 12px;
}

ion-list-header {
  font-weight: 700;
  color: var(--ion-color-primary);
}

.scope-row-container {
  border-bottom: 1px solid rgba(var(--ion-text-color-rgb), 0.05);
}

.minimal-item {
  --background: var(--ion-item-background, #fff);
  --padding-start: 12px;
  --padding-end: 12px;
  --min-height: 44px;
}

.value-item {
  border-left: 1px solid rgba(var(--ion-text-color-rgb), 0.05);
}

.val-prefix {
  font-size: 13px;
  font-weight: 700;
  opacity: 0.5;
  margin-right: 4px;
}

.url-item {
  margin-bottom: 12px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 10px;
}

.project-info-footer {
  margin: 32px 16px 24px 16px;
  padding: 16px;
  background: rgba(var(--ion-color-step-150-rgb), 0.4);
  border: 1px dashed rgba(var(--ion-color-step-300-rgb), 0.5);
  border-radius: 16px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.project-info-footer ion-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
  opacity: 0.6;
}

.info-text h3 {
  margin: 0 0 8px 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--ion-color-step-800);
}

.info-text p {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--ion-color-step-600);
}

.info-text strong {
  color: var(--ion-color-primary);
}

.numeric-input::part(native) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
