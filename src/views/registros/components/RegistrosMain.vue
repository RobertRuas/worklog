<!--
  Módulo: RegistrosMain.vue
  Propósito: Componente central da tela de Registros.
  Contém o calendário compacto (semanal/mensal), a lista de registros com linha do tempo
  e toda a lógica de estado, fetch e interações. Renderizado por RegistrosPage.vue.
-->
<template>
  <!-- Cabeçalho padronizado com botões de ação -->
  <PageHeader title="Registros">
    <template #actions>
      <!-- Toggle calendário / lista -->
      <ion-button @click="toggleView">
        <ion-icon slot="icon-only" :icon="viewMode === 'calendar' ? listOutline : calendarNumberOutline"></ion-icon>
      </ion-button>
      <!-- Abrir modal de novo registro -->
      <ion-button @click="openModal()">
        <ion-icon slot="icon-only" :icon="addOutline"></ion-icon>
      </ion-button>
    </template>
  </PageHeader>

  <ion-content :fullscreen="true" class="registros-content">
    <!-- Pull to Refresh -->
    <PullToRefresh :on-refresh="handleRefresh" />
    
    <!-- Toggle Semanal / Mensal + Calendário (só visível no modo calendário) -->
    <div class="calendar-section" v-if="viewMode === 'calendar'">
      <ion-toolbar class="segment-toolbar">
        <ion-segment v-model="calendarMode" mode="ios" class="full-segment" @ionChange="onCalendarModeChange">
          <ion-segment-button value="week">
            <ion-label>Semanal</ion-label>
          </ion-segment-button>
          <ion-segment-button value="month">
            <ion-label>Mensal</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>

      <!-- Navegação de período -->
      <div class="calendar-nav" v-if="viewMode === 'calendar'">
        <ion-button fill="clear" size="small" @click="navigatePeriod(-1)">
          <ion-icon slot="icon-only" :icon="chevronBackOutline"></ion-icon>
        </ion-button>
        <span class="period-label">{{ periodLabel }}</span>
        <ion-button fill="clear" size="small" @click="navigatePeriod(1)">
          <ion-icon slot="icon-only" :icon="chevronForwardOutline"></ion-icon>
        </ion-button>
      </div>

      <!-- Calendário compacto (oculto no modo lista) -->
      <div class="mini-calendar" v-if="viewMode === 'calendar'">
        <!-- Cabeçalho Dom-Sab -->
        <div class="cal-weekdays">
          <span v-for="d in weekDayNames" :key="d">{{ d }}</span>
        </div>

        <!-- Grid de dias (7 colunas para semana ou mês) -->
        <div class="cal-grid" :class="calendarMode">
          <div
            v-for="(day, idx) in calendarDays"
            :key="idx"
            class="cal-day"
            :class="{
              'other-month': day.otherMonth,
              'today': day.isToday,
              'selected': day.isSelected
            }"
            @click="selectDay(day)"
          >
            <span class="day-num">{{ day.num }}</span>
            <!-- Dot verde indica dias com pelo menos 1 registro -->
            <span class="record-dot" v-if="day.hasRecords"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Spinner de carregamento -->
    <div v-if="loading" class="ion-text-center ion-padding">
      <ion-spinner name="crescent"></ion-spinner>
    </div>

    <div v-else>
      <!-- MODO CALENDÁRIO: Mostra registros do dia selecionado -->
      <template v-if="viewMode === 'calendar'">
        <!-- Cabeçalho do dia com total de horas discreto -->
        <div class="day-header" v-if="registros.length">
          <span class="day-header-label">{{ selectedDayLabel }}</span>
          <span class="day-header-total" v-if="totalHorasDia !== '0.0'">{{ totalHorasDia }}h</span>
        </div>

        <!-- Lista de registros do dia -->
        <ion-list :inset="true" class="records-list">
          <ion-item-sliding v-for="reg in registros" :key="reg.uniqueID">
              <ion-item button @click="openModal(reg)" class="record-item">

                <!-- Coluna esquerda: entrada e saída -->
                <div slot="start" class="time-horarios">
                  <span class="time-label">{{ formatTime(reg.horaEntrada) }}</span>
                  <span class="time-label">{{ formatTime(reg.horaSaida) }}</span>
                </div>

                <!-- Coluna direita: total centralizado -->
                <div slot="start" class="time-total">
                  <span class="time-total-text" v-if="calcDuration(reg)">{{ calcDuration(reg) }}</span>
                </div>

                <!-- Informações do registro -->
                <ion-label class="record-label">
                  <div class="record-main">
                    <span class="record-project">{{ reg.projeto?.nome || 'Sem projeto' }}</span>
                    <span class="status-badge" :class="getStatusClass(reg.status?.descricao)">{{ reg.status?.descricao || 'Pendente' }}</span>
                  </div>
                  <div class="record-meta" v-if="reg.escopo || reg.projetoTurbina">
                    <span class="meta-item" v-if="reg.escopo">{{ reg.escopo?.descricao }}</span>
                    <span class="meta-dot" v-if="reg.escopo && reg.projetoTurbina">·</span>
                    <span class="meta-item" v-if="reg.projetoTurbina">{{ reg.projetoTurbina?.descricao }}</span>
                  </div>
                  <div class="record-detail" v-if="reg.wtg_elemento">
                    <ion-icon :icon="hardwareChipOutline" class="detail-icon"></ion-icon>
                    <span>{{ reg.wtg_elemento?.descricao }}</span>
                  </div>
                </ion-label>
              </ion-item>

              <ion-item-options side="end">
                <ion-item-option color="danger" @click="handleDelete(reg.uniqueID)">
                  <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                </ion-item-option>
              </ion-item-options>
          </ion-item-sliding>
        </ion-list>

        <!-- Estado vazio -->
        <div v-if="!registros.length" class="empty-state">
          <ion-icon :icon="calendarOutline"></ion-icon>
          <p>Nenhum registro</p>
          <ion-button fill="clear" size="small" @click="openModal()">Adicionar</ion-button>
        </div>

        <!-- Dica de swipe (só com registros) -->
        <div class="tip-container-inline" v-if="registros.length">
          <ion-icon :icon="informationCircleOutline"></ion-icon>
          <span>Arraste para a esquerda para excluir</span>
        </div>
      </template>

      <!-- MODO LISTA: Mostra todos os registros agrupados por dia -->
      <template v-else>
        <!-- Seletor de Rotação no modo lista -->
        <div class="rotacao-selector-lista">
          <ion-select 
            v-model="rotacaoSelecionada" 
            label="Rotação"
            label-placement="stacked"
            placeholder="Selecionar rotação"
            interface="popover"
            @ionChange="onRotacaoChange"
            class="rotacao-select"
          >
            <ion-select-option v-for="r in rotacoes" :key="r.uniqueID" :value="r.uniqueID">
              {{ r.descricao || `Rotação ${r.uniqueID}` }}
            </ion-select-option>
          </ion-select>
          
          <!-- Botão de ordenação -->
          <div class="ordem-container">
            <span class="ordem-titulo">Ordenar:</span>
            <ion-button 
              fill="clear" 
              size="small" 
              @click="toggleOrdem"
              class="btn-ordem"
            >
              <ion-icon 
                slot="icon-only" 
                :icon="reorderTwoOutline"
              ></ion-icon>
              <span class="ordem-label">{{ ordemCrescente ? 'Mais antigos' : 'Mais recentes' }}</span>
            </ion-button>
          </div>
        </div>

        <div v-if="Object.keys(registrosPorDia).length === 0" class="empty-state">
          <ion-icon :icon="calendarOutline"></ion-icon>
          <p>Nenhum registro no período</p>
          <ion-button fill="clear" size="small" @click="openModal()">Adicionar</ion-button>
        </div>

        <div v-else>
          <div v-for="(regs, dia) in registrosPorDia" :key="dia" class="dia-grupo">
            <!-- Header do dia com data -->
            <div class="dia-header">
              <span class="dia-label">{{ formatarDataDia(dia) }}</span>
            </div>

            <!-- Registros do dia -->
            <ion-list :inset="true" class="records-list">
              <ion-item-sliding v-for="reg in regs" :key="reg.uniqueID">
                <ion-item button @click="openModal(reg)" class="record-item">
                  <!-- Coluna esquerda: entrada e saída -->
                  <div slot="start" class="time-horarios">
                    <span class="time-label">{{ formatTime(reg.horaEntrada) }}</span>
                    <span class="time-label">{{ formatTime(reg.horaSaida) }}</span>
                  </div>

                  <!-- Coluna direita: total centralizado -->
                  <div slot="start" class="time-total">
                    <span class="time-total-text" v-if="calcDuration(reg)">{{ calcDuration(reg) }}</span>
                  </div>

                  <ion-label class="record-label">
                    <div class="record-main">
                      <span class="record-project">{{ reg.projeto?.nome || 'Sem projeto' }}</span>
                      <span class="status-badge" :class="getStatusClass(reg.status?.descricao)">{{ reg.status?.descricao || 'Pendente' }}</span>
                    </div>
                    <div class="record-meta" v-if="reg.escopo || reg.projetoTurbina">
                      <span class="meta-item" v-if="reg.escopo">{{ reg.escopo?.descricao }}</span>
                      <span class="meta-dot" v-if="reg.escopo && reg.projetoTurbina">·</span>
                      <span class="meta-item" v-if="reg.projetoTurbina">{{ reg.projetoTurbina?.descricao }}</span>
                    </div>
                    <div class="record-detail" v-if="reg.wtg_elemento">
                      <ion-icon :icon="hardwareChipOutline" class="detail-icon"></ion-icon>
                      <span>{{ reg.wtg_elemento?.descricao }}</span>
                    </div>
                  </ion-label>
                </ion-item>

                <ion-item-options side="end">
                  <ion-item-option color="danger" @click="handleDelete(reg.uniqueID)">
                    <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                  </ion-item-option>
                </ion-item-options>
              </ion-item-sliding>
            </ion-list>
          </div>
        </div>
      </template>
    </div>

    <!-- Modal de novo/editar registro -->
    <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false">
      <RegistroModal
        :registro="selectedRegistro"
        :initialDate="selectedDate"
        @save="handleSave"
        @cancel="isModalOpen = false"
      />
    </ion-modal>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton,
  IonContent, IonButton, IonIcon, IonList, IonItem, IonLabel,
  IonItemSliding, IonItemOptions, IonItemOption, IonSpinner,
  IonModal, IonSegment, IonSegmentButton, toastController, alertController
} from '@ionic/vue';
import {
  addOutline, trashOutline, calendarOutline, informationCircleOutline,
  listOutline, calendarNumberOutline, hardwareChipOutline,
  chevronBackOutline, chevronForwardOutline, repeatOutline,
  reorderTwoOutline
} from 'ionicons/icons';
import api from '../../../api/api';
import RegistroModal from './RegistroModal.vue';
import PageHeader from '../../../components/PageHeader.vue';
import PullToRefresh from '../../../components/PullToRefresh.vue';

// ─── Estado principal ──────────────────────────────────────────────────────────
const registros        = ref<any[]>([]);
const loading          = ref(false);
const isModalOpen      = ref(false);
const selectedRegistro = ref<any>(null);
const calendarMode     = ref<'week' | 'month'>('week'); // Padrão: semanal
const viewMode         = ref<'calendar' | 'list'>('calendar');
const rotacoes         = ref<any[]>([]);
const rotacaoSelecionada = ref<number | null>(null);
const ordemCrescente   = ref(false); // false = mais recente primeiro (padrão)

// Data selecionada (hoje por padrão, sem componente de hora)
const today = new Date();
today.setHours(0, 0, 0, 0);
const selectedDate  = ref(today.toISOString());
const anchorDate    = ref(new Date(today));

// Datas (YYYY-MM-DD) com pelo menos 1 registro no período visível
const datesWithRecords = ref<Set<string>>(new Set());

// ─── Constantes de display ─────────────────────────────────────────────────────
const weekDayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const monthNames   = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// ─── Label do dia selecionado para o separador ("Terça, 15 de Abr") ───────────
const selectedDayLabel = computed(() => {
  const d = new Date(selectedDate.value);
  const local = new Date(d.getTime() + d.getTimezoneOffset() * 60000);
  const dias = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  return `${dias[local.getDay()]}, ${local.getDate()} de ${monthNames[local.getMonth()]}`;
});

// ─── Grid de dias do calendário ────────────────────────────────────────────────
const calendarDays = computed(() => {
  const today   = new Date();
  const todayStr = toDateStr(today);
  const selStr   = toDateStr(new Date(selectedDate.value));

  if (calendarMode.value === 'week') {
    // Modo semanal: usar anchorDate como referência
    const firstDay = new Date(anchorDate.value);
    firstDay.setDate(anchorDate.value.getDate() - anchorDate.value.getDay());
    firstDay.setHours(0, 0, 0, 0);
    
    return Array.from({ length: 7 }, (_, i) => {
      const d   = new Date(firstDay);
      d.setDate(firstDay.getDate() + i);
      const str = toDateStr(d);
      return { 
        date: new Date(d), 
        num: d.getDate(), 
        otherMonth: false,
        isToday: str === todayStr, 
        isSelected: str === selStr,
        hasRecords: datesWithRecords.value.has(str) 
      };
    });
  }

  // Modo mensal: usar anchorDate como referência
  const year  = anchorDate.value.getFullYear();
  const month = anchorDate.value.getMonth();
  const first = new Date(year, month, 1);
  const last  = new Date(year, month + 1, 0);
  const days: any[] = [];

  // Dias do mês anterior para preencher
  for (let i = first.getDay(); i > 0; i--) {
    const d   = new Date(year, month, 1 - i);
    const str = toDateStr(d);
    days.push({ date: d, num: d.getDate(), otherMonth: true,
      isToday: str === todayStr, isSelected: str === selStr,
      hasRecords: datesWithRecords.value.has(str) });
  }
  
  // Dias do mês atual
  for (let n = 1; n <= last.getDate(); n++) {
    const d   = new Date(year, month, n);
    const str = toDateStr(d);
    days.push({ date: d, num: n, otherMonth: false,
      isToday: str === todayStr, isSelected: str === selStr,
      hasRecords: datesWithRecords.value.has(str) });
  }
  
  // Dias do próximo mês para preencher
  for (let i = 1; i <= 6 - last.getDay(); i++) {
    const d   = new Date(year, month + 1, i);
    const str = toDateStr(d);
    days.push({ date: d, num: d.getDate(), otherMonth: true,
      isToday: str === todayStr, isSelected: str === selStr,
      hasRecords: datesWithRecords.value.has(str) });
  }
  return days;
});

// ─── Total de horas do dia (computed) ─────────────────────────────────────────
const totalHorasDia = computed(() => {
  let mins = 0;
  registros.value.forEach(r => {
    if (r.horaEntrada && r.horaSaida) {
      mins += (new Date(r.horaSaida).getTime() - new Date(r.horaEntrada).getTime()) / 60000;
    }
  });
  return (mins / 60).toFixed(1);
});

// ─── Registros agrupados por dia (para modo lista) ───────────────────────────
const registrosPorDia = computed(() => {
  const grupos: Record<string, any[]> = {};
  
  registros.value.forEach(r => {
    const dia = r.data?.split('T')[0] || 'Sem data';
    if (!grupos[dia]) grupos[dia] = [];
    grupos[dia].push(r);
  });
  
  // Ordenar por data (crescente ou decrescente baseado na seleção)
  return Object.keys(grupos)
    .sort((a, b) => ordemCrescente.value ? a.localeCompare(b) : b.localeCompare(a))
    .reduce((obj, key) => {
      obj[key] = grupos[key];
      return obj;
    }, {} as Record<string, any[]>);
});

// ─── Toggle ordem de ordenação ──────────────────────────────────────────────
const toggleOrdem = () => {
  ordemCrescente.value = !ordemCrescente.value;
};

// ─── Helpers de formatação ────────────────────────────────────────────────────
const formatarDataDia = (dia: string) => {
  if (dia === 'Sem data') return 'sem data';
  const date = new Date(dia + 'T12:00:00');
  return date.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
};

const calcularHorasDia = (regs: any[]) => {
  let mins = 0;
  regs.forEach(r => {
    if (r.horaEntrada && r.horaSaida) {
      mins += (new Date(r.horaSaida).getTime() - new Date(r.horaEntrada).getTime()) / 60000;
    }
  });
  return (mins / 60).toFixed(1);
};

const getStatusClass = (status: string) => {
  if (!status) return 'status-pendente';
  const lower = status.toLowerCase();
  if (lower.includes('conclu') || lower.includes('finaliz')) return 'status-concluido';
  if (lower.includes('progress') || lower.includes('andamento')) return 'status-andamento';
  if (lower.includes('pendente')) return 'status-pendente';
  return 'status-pendente';
};

// ─── Helpers de data ──────────────────────────────────────────────────────────
function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekBounds(anchor: Date) {
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - anchor.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end };
}

function getMonthBounds(anchor: Date) {
  return {
    start: new Date(anchor.getFullYear(), anchor.getMonth(), 1),
    end:   new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)
  };
}

// ─── Fetch: registros do dia selecionado ou da rotação (modo lista) ───────────
const fetchRegistros = async () => {
  loading.value = true;
  try {
    let dataInicio: string;
    let dataFim: string;
    
    if (viewMode.value === 'calendar') {
      // Modo calendário: busca só do dia selecionado
      const date = toDateStr(new Date(selectedDate.value));
      dataInicio = date;
      dataFim = date;
    } else {
      // Modo lista: busca TODOS os registros da rotação selecionada
      if (rotacaoSelecionada.value) {
        const res = await api.get('/registros', { params: { rotacaoID: rotacaoSelecionada.value } });
        registros.value = res.data;
      } else {
        registros.value = [];
      }
      loading.value = false;
      return;
    }
    
    const res = await api.get('/registros', { params: { dataInicio, dataFim } });
    registros.value = res.data;
  } catch {
    showToast('Erro ao carregar registros', 'danger');
  } finally {
    loading.value = false;
  }
};

// ─── Fetch: rotações disponíveis ──────────────────────────────────────────────
const fetchRotacoes = async () => {
  try {
    const res = await api.get('/rotacoes');
    rotacoes.value = res.data;
    // Sempre selecionar última rotação por padrão
    if (rotacoes.value.length > 0) {
      const ultimaRotacao = rotacoes.value[rotacoes.value.length - 1].uniqueID;
      rotacaoSelecionada.value = ultimaRotacao;
    }
  } catch (error) {
    console.error('Erro ao carregar rotações:', error);
  }
};

const onRotacaoChange = () => {
  if (viewMode.value === 'list') {
    fetchRegistros();
  }
};

// ─── Fetch: datas com registros no período visível (para os dots) ─────────────
const fetchDatesWithRecords = async () => {
  try {
    // Usar anchorDate como referência (não today)
    const bounds = calendarMode.value === 'week'
      ? getWeekBounds(anchorDate.value)
      : getMonthBounds(anchorDate.value);
    const res = await api.get('/registros', {
      params: { dataInicio: toDateStr(bounds.start), dataFim: toDateStr(bounds.end) }
    });
    const set = new Set<string>();
    (res.data as any[]).forEach(r => { if (r.data) set.add(r.data.split('T')[0]); });
    datesWithRecords.value = set;
  } catch {
    // falha silenciosa — dots apenas não surgem
  }
};

// ─── Selecionar dia no grid ────────────────────────────────────────────────────
const selectDay = (day: any) => {
  selectedDate.value = toDateStr(day.date);
  fetchRegistros();
};

// ─── Navegar período (anterior ou próximo) ────────────────────────────────────
const navigatePeriod = (direction: number) => {
  const newAnchor = new Date(anchorDate.value);
  if (calendarMode.value === 'week') {
    newAnchor.setDate(newAnchor.getDate() + (direction * 7));
  } else {
    newAnchor.setMonth(newAnchor.getMonth() + direction);
  }
  anchorDate.value = newAnchor;
  fetchDatesWithRecords();
};

// Label do período atual
const periodLabel = computed(() => {
  const anchor = anchorDate.value;
  if (calendarMode.value === 'week') {
    const bounds = getWeekBounds(anchor);
    const startDay = bounds.start.getDate();
    const endDay = bounds.end.getDate();
    const month = monthNames[bounds.start.getMonth()];
    return `${startDay} - ${endDay} ${month}`;
  } else {
    const month = monthNames[anchor.getMonth()];
    const year = anchor.getFullYear();
    return `${month} ${year}`;
  }
});

// Ao mudar entre semanal/mensal
const onCalendarModeChange = () => {
  anchorDate.value = new Date();
  fetchDatesWithRecords();
};

// ─── Toggle calendário / lista ─────────────────────────────────────────────────
const toggleView = () => {
  viewMode.value = viewMode.value === 'calendar' ? 'list' : 'calendar';
  // Recarregar registros ao alternar modo
  fetchRegistros();
};

// ─── Modal ────────────────────────────────────────────────────────────────────
const openModal = (registro: any = null) => {
  selectedRegistro.value = registro;
  isModalOpen.value = true;
};

const handleSave = async () => {
  isModalOpen.value = false;
  await fetchRegistros();
  await fetchDatesWithRecords();
};

// Pull to refresh
const handleRefresh = async () => {
  await fetchRegistros();
  await fetchDatesWithRecords();
};

// ─── Delete com confirmação ────────────────────────────────────────────────────
const handleDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Excluir Registro',
    message: 'Esta ação removerá as horas registradas.',
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Excluir',
        role: 'destructive',
        handler: async () => {
          try {
            await api.delete(`/registros/${id}`);
            await fetchRegistros();
            await fetchDatesWithRecords();
            showToast('Registro excluído', 'success');
          } catch {
            showToast('Erro ao excluir', 'danger');
          }
        }
      }
    ]
  });
  await alert.present();
};

// ─── Formatação de hora ───────────────────────────────────────────────────────
const formatTime = (iso: string) => {
  if (!iso) return '--:--';
  return new Date(iso).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
};

// ─── Duração calculada ────────────────────────────────────────────────────────
const calcDuration = (reg: any): string => {
  if (!reg.horaEntrada || !reg.horaSaida) return '';
  const mins = Math.round((new Date(reg.horaSaida).getTime() - new Date(reg.horaEntrada).getTime()) / 60000);
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h${m}`;
};

// ─── Toast helper ──────────────────────────────────────────────────────────────
async function showToast(message: string, color: string) {
  const t = await toastController.create({ message, duration: 2000, color, position: 'bottom', cssClass: 'custom-toast' });
  await t.present();
}

// ─── Recalcula dots ao mudar modo (calendário estático) ───────────────────────
watch(calendarMode, () => fetchDatesWithRecords(), { immediate: false });

// ─── Inicialização ─────────────────────────────────────────────────────────────
onMounted(async () => {
  // 1. Primeiro carrega as rotações
  await fetchRotacoes();
  
  // 2. Depois carrega os registros (já com filtro se estiver no modo lista)
  await fetchRegistros();
  
  // 3. Carrega datas com registros para os dots
  await fetchDatesWithRecords();
});
</script>

<style scoped>
/* ─── Conteúdo Principal ─────────────────────────────────────────────── */
.registros-content {
  --background: var(--ion-background-color);
}

/* ─── Seção do Calendário ─────────────────────────────────────────────── */
.calendar-section {
  background: var(--ion-background-color);
  border-bottom: 1px solid rgba(var(--ion-text-color-rgb), 0.06);
}

/* ─── Toolbar do segmento Semanal/Mensal ──────────────────────────────────── */
.segment-toolbar {
  --min-height: 40px;
  --padding-top: 0;
  --padding-bottom: 6px;
  --background: var(--ion-toolbar-background);
}

.compact-segment,
.full-segment {
  width: 100%;
  max-width: 300px;
  margin: 0 auto;
  --background: rgba(var(--ion-text-color-rgb), 0.08);
  border-radius: 8px;
}

.compact-segment ion-label,
.full-segment ion-label {
  font-size: 13px;
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
}

/* ─── Navegação do Calendário ─────────────────────────────────────────────── */
.calendar-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 8px 16px;
  background: var(--ion-background-color);
}

.period-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
  min-width: 120px;
  text-align: center;
}

/* ─── Calendário compacto ─────────────────────────────────────────────────── */
.mini-calendar {
  background: var(--ion-toolbar-background);
  padding: 8px 12px 10px;
  border-bottom: 1px solid rgba(var(--ion-text-color-rgb), 0.06);
}

.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 2px;
}

.cal-weekdays span {
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  opacity: 0.35;
  padding: 2px 0;
}

.cal-grid.week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  min-height: 26px;
}

.cal-grid.month {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  min-height: 180px;
}

.cal-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4px 0 3px;
  min-height: 26px;
  cursor: pointer;
  border-radius: 8px;
  position: relative;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.cal-day:active {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.day-num {
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}

.cal-day.other-month .day-num { opacity: 0.2; }

.cal-day.today .day-num {
  color: var(--ion-color-primary);
  font-weight: 700;
}

.cal-day.selected .day-num {
  background: var(--ion-color-primary);
  color: #fff;
  border-radius: 50%;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Dot verde de registros */
.record-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34C759;
  margin-top: 2px;
}

.cal-day.selected .record-dot {
  background: rgba(255, 255, 255, 0.7);
}

/* ─── Cabeçalho do dia (separador) ───────────────────────────────────────── */
.day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px 6px;
}

.day-header-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  opacity: 0.45;
}

.day-header-total {
  font-size: 11px;
  font-weight: 700;
  color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  padding: 2px 8px;
  border-radius: 10px;
}

/* ─── Agrupamento por dia (modo lista) ──────────────────────────────────── */
.dia-grupo {
  margin-bottom: 20px;
}

.dia-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
  background: var(--ion-background-color);
  border-bottom: 1px solid rgba(var(--ion-text-color-rgb), 0.05);
  margin-bottom: 6px;
}

.dia-label {
  font-size: 11px;
  font-weight: 500;
  text-transform: lowercase;
  color: var(--ion-text-color);
  opacity: 0.5;
}

.dia-total {
  font-size: 12px;
  font-weight: 700;
  color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  padding: 3px 10px;
  border-radius: 12px;
}

/* Seletor de rotação no modo lista */
.rotacao-selector-lista {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 12px;
  background: var(--ion-background-color);
}

.rotacao-select {
  flex: 1;
  --padding-start: 12px;
  --padding-end: 12px;
  background: var(--ion-item-background);
  border-radius: 12px;
  border: 1px solid var(--ion-border-color);
}

/* Container de ordenação */
.ordem-container {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ordem-titulo {
  font-size: 11px;
  font-weight: 600;
  color: var(--ion-text-color);
  opacity: 0.6;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Botão de ordenação */
.btn-ordem {
  --padding-start: 12px;
  --padding-end: 12px;
  background: var(--ion-item-background);
  border-radius: 8px;
  border: 1px solid var(--ion-border-color);
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 140px;
}

.btn-ordem:hover {
  background: var(--ion-item-background-focused);
}

.btn-ordem ion-icon {
  font-size: 18px;
  color: var(--ion-color-primary);
}

.ordem-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ion-text-color);
  white-space: nowrap;
}

.rotacao-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(135deg, rgba(var(--ion-color-primary-rgb), 0.05), rgba(var(--ion-color-primary-rgb), 0.1));
  border-radius: 12px;
  margin-bottom: 12px;
}

.rotacao-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.rotacao-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

/* ─── Lista e items ───────────────────────────────────────────────────────── */
.records-list {
  margin-top: 0;
  flex: 1;
  min-width: 0;
}

/* Item de registro com altura compacta */
.record-item {
  --padding-start: 12px;
  --padding-end: 12px;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: 56px;
  align-items: center; /* Garantir o alinhamento vertical do bloco todo */
}

/* ─── Layout de horas: 2 colunas ─────────────────────────────────────── */
/* Coluna esquerda: entrada e saída em 2 linhas */
.time-horarios {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin-right: 0px;
  flex-shrink: 0;
  min-width: 45px;
}

/* Coluna direita: total em 1 linha centralizado */
.time-total {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0px;
  flex-shrink: 0;
  min-width: 40px;
}

/* Horários em cinza discreto */
.time-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--ion-color-step-500);
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0;
  white-space: nowrap;
}

/* Total em cinza discreto */
.time-total-text {
  font-size: 11px;
  font-weight: 600;
  color: var(--ion-color-step-500);
  white-space: nowrap;
}

/* Label do registro — coluna de informações */
.record-label {
  display: flex !important;
  flex-direction: column;
  gap: 3px;
  overflow: hidden;
}

.record-main {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.record-project {
  font-size: 14px;
  font-weight: 700;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Badge de status */
.status-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 8px;
  flex-shrink: 0;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.status-concluido {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.status-andamento {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.status-pendente {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
}

.record-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 12px;
  color: var(--ion-color-step-500);
}

.meta-dot {
  font-size: 12px;
  opacity: 0.3;
}

.record-detail {
  display: flex;
  align-items: center;
  gap: 4px;
}

.detail-icon {
  font-size: 11px;
  opacity: 0.35;
}

.record-detail span {
  font-size: 11px;
  color: var(--ion-color-step-400);
}

/* ─── Estado vazio ────────────────────────────────────────────────────────── */
.empty-state {
  text-align: center;
  padding: 50px 40px;
  opacity: 0.3;
}

.empty-state ion-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.empty-state p {
  font-size: 13px;
  margin: 0 0 8px;
}

/* ─── Dica de swipe ───────────────────────────────────────────────────────── */
.tip-container-inline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  opacity: 0.3;
  font-size: 11px;
  margin: 24px 0 60px;
  pointer-events: none;
}

.tip-container-inline ion-icon {
  font-size: 14px;
}
</style>
