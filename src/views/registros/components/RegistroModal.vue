<!-- 
Módulo: RegistroModal.vue 
Propósito: Formulário de alta densidade para Registro de Horas.
Inclui seletores dinâmicos baseados no projeto selecionado.
-->
<template>
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button @click="$emit('cancel')">Cancelar</ion-button>
      </ion-buttons>
      <ion-title>{{ registro ? 'Editar Registro' : 'Novo Registro' }}</ion-title>
      <ion-buttons slot="end">
        <ion-button :strong="true" @click="handleSave" :disabled="!isFormValid">Salvar</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding gray-bg">
    <!-- GRUPO 1: ROTAÇÃO (OBRIGATÓRIO) -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Rotação de Trabalho</ion-list-header>
      
      <ion-item>
        <ion-icon slot="start" :icon="repeatOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Rotação" 
          label-placement="start" 
          v-model="form.rotacaoID" 
          placeholder="Selecionar rotação" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="r in rotacoes" :key="r.uniqueID" :value="r.uniqueID">
            {{ r.descricao || `Rotação ${r.uniqueID}` }}
          </ion-select-option>
        </ion-select>
      </ion-item>
    </ion-list>

    <!-- GRUPO 2: DATA E PERÍODO -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Data e Período de Trabalho</ion-list-header>
      
      <!-- Seletor de Data -->
      <ion-item lines="full">
        <ion-icon slot="start" :icon="calendarOutline" class="field-icon"></ion-icon>
        <ion-input 
          label="Data" 
          label-placement="stacked" 
          type="date"
          v-model="form.dataISO"
        ></ion-input>
      </ion-item>
      
      <!-- Seletores de Hora -->
      <div class="time-row">
        <div class="time-col">
          <ion-item lines="none">
            <ion-select 
              label="Início" 
              label-placement="stacked" 
              v-model="form.horaEntrada" 
              placeholder="--:--" 
              interface="popover"
              class="compact-select"
            >
              <ion-select-option v-for="hora in horasDisponiveis" :key="hora.value" :value="hora.value">
                {{ hora.label }}
              </ion-select-option>
            </ion-select>
          </ion-item>
        </div>
        
        <div class="time-col">
          <ion-item lines="none">
            <ion-select 
              label="Fim" 
              label-placement="stacked" 
              v-model="form.horaSaida" 
              placeholder="--:--" 
              interface="popover"
              class="compact-select"
            >
              <ion-select-option v-for="hora in horasDisponiveis" :key="hora.value" :value="hora.value">
                {{ hora.label }}
              </ion-select-option>
            </ion-select>
          </ion-item>
        </div>
      </div>
    </ion-list>

    <!-- GRUPO 2: CONTEXTO DO PROJETO -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Identificação do Projeto</ion-list-header>
      
      <ion-item>
        <ion-icon slot="start" :icon="folderOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Projeto" 
          label-placement="start" 
          v-model="form.projetoID" 
          placeholder="Selecionar" 
          @ionChange="onProjetoChange" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="p in projetos" :key="p.uniqueID" :value="p.uniqueID">
            {{ p.nome }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <ion-item :disabled="!form.projetoID">
        <ion-icon slot="start" :icon="constructOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Turbina" 
          label-placement="start" 
          v-model="form.projetoTurbinaID" 
          placeholder="Modelo" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="t in turbinasDisponiveis" :key="t.uniqueID" :value="t.uniqueID">
            {{ t.descricao }}
          </ion-select-option>
        </ion-select>
      </ion-item>
    </ion-list>

    <!-- GRUPO 3: EXECUÇÃO -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Execução Técnico-Operacional</ion-list-header>
      
      <ion-item :disabled="!form.projetoID">
        <ion-icon slot="start" :icon="briefcaseOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Atividade" 
          label-placement="start" 
          v-model="form.escopoID" 
          placeholder="Escopo" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="e in escoposDisponiveis" :key="e.uniqueID" :value="e.uniqueID">
            {{ e.descricao }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <ion-item>
        <ion-icon slot="start" :icon="layersOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Elemento" 
          label-placement="start" 
          v-model="form.wtg_ElementoID" 
          placeholder="WTG" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="w in wtgElementos" :key="w.uniqueID" :value="w.uniqueID">
            {{ w.descricao }}
          </ion-select-option>
        </ion-select>
      </ion-item>
    </ion-list>

    <!-- GRUPO 3.5: STATUS (BASEADO NO PROJETO) -->
    <ion-list :inset="true" class="form-group-card" v-if="form.projetoID">
      <ion-list-header>Status do Registro</ion-list-header>
      
      <ion-item v-if="statusProjeto.length > 0">
        <ion-icon slot="start" :icon="checkmarkCircleOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Status" 
          label-placement="start" 
          v-model="form.statusID" 
          placeholder="Selecionar status" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="s in statusProjeto" :key="s.uniqueID" :value="s.uniqueID">
            {{ s.descricao }}
          </ion-select-option>
        </ion-select>
      </ion-item>
      
      <ion-item v-else>
        <ion-label class="ion-text-center">
          <p style="color: var(--ion-color-medium);">Nenhum status disponível para este projeto</p>
        </ion-label>
      </ion-item>
    </ion-list>

    <!-- GRUPO 4: ORGANIZAÇÃO -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Vinculação Administrativa</ion-list-header>
      
      <ion-item lines="none">
        <ion-icon slot="start" :icon="businessOutline" class="field-icon"></ion-icon>
        <ion-select 
          label="Empresa" 
          label-placement="start" 
          v-model="form.empresaID" 
          placeholder="Responsável" 
          interface="popover"
          class="full-width-select"
        >
          <ion-select-option v-for="emp in empresas" :key="emp.uniqueID" :value="emp.uniqueID">
            {{ emp.nome }}
          </ion-select-option>
        </ion-select>
      </ion-item>
    </ion-list>

    <!-- GRUPO 5: OBSERVAÇÕES -->
    <ion-list :inset="true" class="form-group-card">
      <ion-list-header>Observações</ion-list-header>
      
      <ion-item lines="none">
        <ion-textarea 
          label="Observações (opcional)" 
          label-placement="stacked"
          v-model="form.observacoes"
          placeholder="Adicione observações sobre este registro..."
          :auto-grow="true"
          :rows="3"
        ></ion-textarea>
      </ion-item>
    </ion-list>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
  IonContent, IonList, IonItem, IonSelect, IonSelectOption,
  IonModal, IonListHeader, IonText, IonInput, IonTextarea, toastController, alertController 
} from '@ionic/vue';
import { 
  folderOutline, constructOutline, briefcaseOutline, 
  layersOutline, businessOutline, calculatorOutline, calendarOutline,
  checkmarkCircleOutline, repeatOutline
} from 'ionicons/icons';
import api from '../../../api/api';

const props = defineProps<{
  registro?: any;
  initialDate: string;
}>();

const emit = defineEmits(['save', 'cancel']);

// Dados para os seletores
const projetos = ref<any[]>([]);
const wtgElementos = ref<any[]>([]);
const empresas = ref<any[]>([]);
const rotacoes = ref<any[]>([]);
const statusProjeto = ref<any[]>([]);

// Converter data para formato ISO (YYYY-MM-DD)
const toISODate = (dateStr: string) => {
  return dateStr.split('T')[0];
};

const form = ref({
  rotacaoID: null,
  dataISO: toISODate(`${props.initialDate}T12:00:00`),
  projetoID: null,
  projetoTurbinaID: null,
  escopoID: null,
  wtg_ElementoID: null,
  empresaID: null,
  statusID: null,
  observacoes: '',
  horaEntrada: props.registro?.horaEntrada || `${props.initialDate}T08:00`,
  horaSaida: props.registro?.horaSaida || `${props.initialDate}T17:00`
});

// Listas derivadas baseadas no projeto
const turbinasDisponiveis = computed(() => {
  const p = projetos.value.find(proj => proj.uniqueID === form.value.projetoID);
  return p?.projetoTurbinas || [];
});

const escoposDisponiveis = computed(() => {
  const p = projetos.value.find(proj => proj.uniqueID === form.value.projetoID);
  return p?.projetoEscopos || [];
});

// Lista de horas disponíveis (06:00 às 22:00)
const horasDisponiveis = computed(() => {
  const horas = [];
  for (let h = 6; h <= 22; h++) {
    const hora = h.toString().padStart(2, '0');
    horas.push({
      value: `${form.value.dataISO}T${hora}:00`,
      label: `${hora}:00`
    });
  }
  return horas;
});

const isFormValid = computed(() => {
  return form.value.rotacaoID && form.value.projetoID && form.value.horaEntrada && form.value.horaSaida;
});

const fetchData = async () => {
  try {
    const [resProj, resWtg, resEmp, resRot] = await Promise.all([
      api.get('/projetos'),
      api.get('/parametros/wtg'),
      api.get('/parametros/empresas'),
      api.get('/rotacoes')
    ]);
    projetos.value = resProj.data;
    wtgElementos.value = resWtg.data;
    empresas.value = resEmp.data;
    rotacoes.value = resRot.data;

    // Se estiver editando, carregar dados
    if (props.registro) {
      // Extrair data do registro
      const dataRegistro = props.registro.data || props.initialDate;
      const dataISO = dataRegistro.includes('T') ? dataRegistro.split('T')[0] : dataRegistro;
      
      // Extrair horários
      let horaEntrada = props.registro.horaEntrada;
      let horaSaida = props.registro.horaSaida;
      
      // Converter para formato correto se vier como Date
      if (horaEntrada && !(horaEntrada instanceof String)) {
        const d = new Date(horaEntrada);
        horaEntrada = `${dataISO}T${d.getHours().toString().padStart(2, '0')}:00`;
      } else if (horaEntrada && typeof horaEntrada === 'string') {
        // Se já é string mas sem a data correta, ajustar
        const timePart = horaEntrada.includes('T') ? horaEntrada.split('T')[1] : horaEntrada;
        horaEntrada = `${dataISO}T${timePart.substring(0, 5)}`;
      }
      
      if (horaSaida && !(horaSaida instanceof String)) {
        const d = new Date(horaSaida);
        horaSaida = `${dataISO}T${d.getHours().toString().padStart(2, '0')}:00`;
      } else if (horaSaida && typeof horaSaida === 'string') {
        const timePart = horaSaida.includes('T') ? horaSaida.split('T')[1] : horaSaida;
        horaSaida = `${dataISO}T${timePart.substring(0, 5)}`;
      }
      
      form.value = {
        ...props.registro,
        dataISO: dataISO,
        observacoes: props.registro.observacoes || '',
        horaEntrada,
        horaSaida
      };
      
      // Carregar status do projeto selecionado
      if (props.registro.projetoID) {
        await loadStatusProjeto(props.registro.projetoID);
      }
    }
  } catch (error) {
    showToast('Erro ao carregar dados operacionais', 'danger');
  }
};

const loadStatusProjeto = async (projetoID: number) => {
  try {
    const projeto = projetos.value.find(p => p.uniqueID === projetoID);
    if (projeto && projeto.projetoStatus) {
      statusProjeto.value = projeto.projetoStatus;
    }
  } catch (error) {
    console.error('Erro ao carregar status:', error);
  }
};

const onProjetoChange = async () => {
  form.value.projetoTurbinaID = null;
  form.value.escopoID = null;
  form.value.statusID = null;
  
  // Carregar status do projeto selecionado
  if (form.value.projetoID) {
    await loadStatusProjeto(form.value.projetoID);
  } else {
    statusProjeto.value = [];
  }
};

const handleSave = async () => {
  try {
    // Validação de sobreposição de horários
    const entrada = new Date(form.value.horaEntrada);
    const saida = new Date(form.value.horaSaida);
    
    // Verificar se hora de saída é posterior à hora de entrada
    if (saida <= entrada) {
      const alert = await alertController.create({
        header: 'Horário Inválido',
        message: 'O horário de fim deve ser posterior ao horário de início.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    // Buscar todos os registros do mesmo dia para validar sobreposição
    const selectedDate = form.value.dataISO;
    const response = await api.get('/registros', {
      params: {
        dataInicio: selectedDate,
        dataFim: selectedDate
      }
    });
    
    const registrosDoDia = response.data.filter((r: any) => r.uniqueID !== props.registro?.uniqueID);
    
    // Verificar sobreposição com cada registro existente
    for (const registro of registrosDoDia) {
      const regEntrada = new Date(registro.horaEntrada);
      const regSaida = new Date(registro.horaSaida);
      
      // Verifica se há sobreposição: novo início < existente fim E novo fim > existente início
      if (entrada < regSaida && saida > regEntrada) {
        const horaRegEntrada = regEntrada.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const horaRegSaida = regSaida.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        const alert = await alertController.create({
          header: 'Sobreposição de Horários',
          message: `Já existe um registro das ${horaRegEntrada} às ${horaRegSaida}. Não é permitido sobreposição de horários no mesmo dia.`,
          buttons: ['OK']
        });
        await alert.present();
        return;
      }
    }

    const payload = {
      ...form.value,
      data: form.value.dataISO,
      horaEntrada: entrada,
      horaSaida: saida
    };

    if (props.registro) {
      await api.put(`/registros/${props.registro.uniqueID}`, payload);
      showToast('Registro atualizado!', 'success');
    } else {
      await api.post('/registros', payload);
      showToast('Horas registradas!', 'success');
    }
    emit('save');
  } catch (error) {
    showToast('Erro ao salvar registro', 'danger');
  }
};

async function showToast(message: string, color: string) {
  const toast = await toastController.create({
    message, duration: 2000, color, position: 'bottom', cssClass: 'custom-toast'
  });
  await toast.present();
}

onMounted(fetchData);
</script>

<style scoped>
.gray-bg {
  --background: var(--ion-background-color);
}

.form-group-card {
  margin-top: 16px;
  margin-bottom: 24px;
}

ion-list-header {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  font-weight: 700;
  color: var(--ion-color-step-600);
  margin-bottom: 4px;
  padding-left: 12px;
}

/* Icons */
.field-icon {
  font-size: 16px;
  opacity: 0.3;
  margin-right: 12px;
}

/* Datetime Button */
ion-datetime-button {
  --background: transparent;
  --color: var(--ion-text-color);
  width: 100%;
}

ion-datetime-button::part(native) {
  font-size: 16px;
  font-weight: 500;
  padding: 8px 12px;
  background: rgba(var(--ion-text-color-rgb), 0.04);
  border-radius: 8px;
}

/* Time Row - Lado a Lado */
.time-row {
  display: flex;
  gap: 12px;
  padding: 0 8px;
}

.time-col {
  flex: 1;
}

.compact-select {
  --placeholder-color: var(--ion-color-step-400);
  --placeholder-opacity: 0.6;
  font-size: 14px;
  font-weight: 500;
  width: 100%;
  --padding-start: 0;
}

.compact-select::part(label) {
  color: var(--ion-text-color);
  font-weight: 500;
  font-size: 12px;
}

.compact-select::part(text) {
  color: var(--ion-color-step-500);
  font-size: 16px;
  font-weight: 600;
}

ion-select {
  --placeholder-color: var(--ion-color-step-400);
  --placeholder-opacity: 0.6;
  font-size: 14px;
  font-weight: 500;
  width: 100%;
  --padding-start: 0;
}

/* Alinhamento nativo iOS: Label na esquerda, valor na direita */
.full-width-select::part(label) {
  flex: 1;
  color: var(--ion-text-color);
  font-weight: 500;
}

.full-width-select::part(text) {
  text-align: right;
  color: var(--ion-color-step-500);
}

ion-item {
  --padding-start: 12px;
  --min-height: 48px;
}

/* Footer Informativo Fixo */
.form-footer-info {
  position: sticky;
  bottom: 0;
  background: var(--ion-background-color);
  padding: 10px 16px;
  border-top: 1px solid var(--ion-color-step-100);
  display: flex;
  align-items: center;
  margin-top: 24px;
  opacity: 0.7;
}

.footer-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 1;
}

.footer-icon {
  font-size: 14px;
  color: var(--ion-color-step-600);
  flex-shrink: 0;
  margin-top: 1px;
}

.footer-text {
  flex: 1;
}

.footer-value {
  font-size: 11px;
  color: var(--ion-color-step-600);
  font-weight: 400;
  line-height: 1.4;
}
</style>
