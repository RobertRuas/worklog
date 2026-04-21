<!--
  Módulo: RelatoriosMain.vue
  Propósito: Componente central da tela de Relatórios.
  Implementa relatórios visuais com filtros e métricas.
  Renderizado por RelatoriosPage.vue.
-->
<template>
  <RelatoriosHeader ref="headerRef" />

  <ion-content :fullscreen="true" class="relatorios-content">
    <!-- Pull to Refresh -->
    <PullToRefresh :on-refresh="handleRefresh" />

    <!-- Filtros -->
    <div class="filters-section">
      <ion-card class="filters-card">
        <ion-card-content>
          <div class="filters-grid">
            <div class="filter-item">
              <ion-label>Período</ion-label>
              <ion-select v-model="filtroPeriodo" @ionChange="applyFilters" interface="popover">
                <ion-select-option value="week">Esta Semana</ion-select-option>
                <ion-select-option value="month">Este Mês</ion-select-option>
                <ion-select-option value="year">Este Ano</ion-select-option>
                <ion-select-option value="custom">Personalizado</ion-select-option>
              </ion-select>
            </div>

            <div class="filter-item" v-if="filtroPeriodo === 'custom'">
              <ion-label>Data Início</ion-label>
              <ion-input type="date" v-model="dataInicio" @ionChange="applyFilters"></ion-input>
            </div>

            <div class="filter-item" v-if="filtroPeriodo === 'custom'">
              <ion-label>Data Fim</ion-label>
              <ion-input type="date" v-model="dataFim" @ionChange="applyFilters"></ion-input>
            </div>

            <div class="filter-item">
              <ion-label>Projeto</ion-label>
              <ion-select v-model="filtroProjeto" @ionChange="applyFilters" interface="popover">
                <ion-select-option :value="null">Todos</ion-select-option>
                <ion-select-option v-for="projeto in projetos" :key="projeto.uniqueID" :value="projeto.uniqueID">
                  {{ projeto.nome }}
                </ion-select-option>
              </ion-select>
            </div>
          </div>
        </ion-card-content>
      </ion-card>
    </div>

    <!-- Cards de Resumo -->
    <div class="summary-section">
      <div class="summary-grid" :class="{ 'list-view': headerRef?.viewMode === 'list' }">
        <ion-card class="summary-card primary">
          <ion-card-header>
            <div class="summary-header">
              <ion-icon :icon="timeOutline" class="summary-icon"></ion-icon>
              <ion-card-subtitle>Total de Horas</ion-card-subtitle>
            </div>
          </ion-card-header>
          <ion-card-content>
            <div class="summary-value">{{ formatHours(resumo.totalHoras) }}</div>
            <div class="summary-trend" v-if="resumo.totalHoras > 0">
              <ion-icon :icon="trendingUpOutline"></ion-icon>
              <span>{{ resumo.mediaDiaria }}h/dia</span>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="summary-card success">
          <ion-card-header>
            <div class="summary-header">
              <ion-icon :icon="documentTextOutline" class="summary-icon"></ion-icon>
              <ion-card-subtitle>Registros</ion-card-subtitle>
            </div>
          </ion-card-header>
          <ion-card-content>
            <div class="summary-value">{{ resumo.totalRegistros }}</div>
            <div class="summary-trend">
              <span>{{ resumo.totalDias }} dias trabalhados</span>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="summary-card warning">
          <ion-card-header>
            <div class="summary-header">
              <ion-icon :icon="briefcaseOutline" class="summary-icon"></ion-icon>
              <ion-card-subtitle>Projetos Ativos</ion-card-subtitle>
            </div>
          </ion-card-header>
          <ion-card-content>
            <div class="summary-value">{{ resumo.projetosAtivos }}</div>
            <div class="summary-trend">
              <span>no período selecionado</span>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="summary-card info">
          <ion-card-header>
            <div class="summary-header">
              <ion-icon :icon="cashOutline" class="summary-icon"></ion-icon>
              <ion-card-subtitle>Valor Estimado</ion-card-subtitle>
            </div>
          </ion-card-header>
          <ion-card-content>
            <div class="summary-value">{{ formatCurrency(resumo.valorEstimado) }}</div>
            <div class="summary-trend">
              <span>baseado nas funções</span>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </div>

    <!-- Relatórios Detalhados -->
    <div class="reports-section">
      <!-- Horas por Projeto -->
      <ion-card class="report-card">
        <ion-card-header>
          <ion-card-title>Horas por Projeto</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <div v-if="horasPorProjeto.length > 0" class="project-bars">
            <div v-for="item in horasPorProjeto" :key="item.projetoID" class="project-bar-item">
              <div class="project-bar-header">
                <span class="project-bar-name">{{ item.nome }}</span>
                <span class="project-bar-value">{{ formatHours(item.horas) }}</span>
              </div>
              <div class="project-bar-track">
                <div 
                  class="project-bar-fill" 
                  :style="{ width: `${(item.horas / maxHorasProjeto) * 100}%` }"
                ></div>
              </div>
            </div>
          </div>
          <div v-else class="empty-report">
            <ion-icon :icon="folderOutline"></ion-icon>
            <p>Nenhum dado disponível</p>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Horas por Status -->
      <ion-card class="report-card">
        <ion-card-header>
          <ion-card-title>Distribuição por Status</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <div v-if="horasPorStatus.length > 0" class="status-grid">
            <div v-for="item in horasPorStatus" :key="item.statusID" class="status-item">
              <div class="status-badge" :class="getStatusClass(item.descricao)">
                {{ item.descricao }}
              </div>
              <div class="status-value">{{ formatHours(item.horas) }}</div>
            </div>
          </div>
          <div v-else class="empty-report">
            <ion-icon :icon="informationCircleOutline"></ion-icon>
            <p>Nenhum dado disponível</p>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Evolução Temporal -->
      <ion-card class="report-card">
        <ion-card-header>
          <ion-card-title>Evolução Diária (últimos 7 dias)</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <div v-if="evolucaoDiaria.length > 0" class="daily-chart">
            <div v-for="dia in evolucaoDiaria" :key="dia.data" class="daily-bar">
              <div class="daily-bar-value">{{ dia.horas > 0 ? formatHours(dia.horas) : '-' }}</div>
              <div class="daily-bar-fill" :style="{ height: `${(dia.horas / maxHorasDia) * 100}%` }"></div>
              <div class="daily-bar-label">{{ dia.diaSemana }}</div>
            </div>
          </div>
          <div v-else class="empty-report">
            <ion-icon :icon="calendarOutline"></ion-icon>
            <p>Nenhum dado disponível</p>
          </div>
        </ion-card-content>
      </ion-card>
    </div>
  </ion-content>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonLabel, IonSelect, IonSelectOption, IonInput, IonIcon } from '@ionic/vue';
import { 
  timeOutline, 
  documentTextOutline, 
  briefcaseOutline, 
  cashOutline,
  trendingUpOutline,
  folderOutline,
  informationCircleOutline,
  calendarOutline
} from 'ionicons/icons';
import api from '../../../api/api';
import RelatoriosHeader from './RelatoriosHeader.vue';
import PullToRefresh from '../../../components/PullToRefresh.vue';

const headerRef = ref<any>(null);

// Filtros
const filtroPeriodo = ref<'week' | 'month' | 'year' | 'custom'>('month');
const filtroProjeto = ref<number | null>(null);
const dataInicio = ref('');
const dataFim = ref('');

// Dados
const projetos = ref<any[]>([]);
const registros = ref<any[]>([]);

// Calcular datas baseado no período
const getPeriodDates = (): { inicio: string; fim: string } => {
  const now = new Date();
  let inicio: Date;
  const fim = now;

  switch (filtroPeriodo.value) {
    case 'week':
      inicio = new Date(now);
      inicio.setDate(now.getDate() - now.getDay());
      break;
    case 'month':
      inicio = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      inicio = new Date(now.getFullYear(), 0, 1);
      break;
    case 'custom':
      return { inicio: dataInicio.value, fim: dataFim.value };
    default:
      inicio = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return {
    inicio: inicio.toISOString().split('T')[0],
    fim: fim.toISOString().split('T')[0]
  };
};

// Buscar dados
const fetchData = async () => {
  try {
    const [resProjetos, resRegistros] = await Promise.all([
      api.get('/projetos'),
      api.get('/registros')
    ]);

    projetos.value = resProjetos.data;
    registros.value = resRegistros.data;
    applyFilters();
  } catch (error) {
    console.error('Erro ao carregar relatórios:', error);
  }
};

// Aplicar filtros
const applyFilters = () => {
  const { inicio, fim } = getPeriodDates();
  
  let filtered = registros.value.filter(reg => {
    const dataReg = new Date(reg.data);
    const dataInicioFilter = new Date(inicio);
    const dataFimFilter = new Date(fim);
    
    const inPeriod = dataReg >= dataInicioFilter && dataReg <= dataFimFilter;
    const inProject = !filtroProjeto.value || reg.projetoID === filtroProjeto.value;
    
    return inPeriod && inProject;
  });

  registrosFiltrados.value = filtered;
  calculateResumo();
};

const registrosFiltrados = ref<any[]>([]);

// Resumo
const resumo = ref({
  totalHoras: 0,
  totalRegistros: 0,
  totalDias: 0,
  projetosAtivos: 0,
  mediaDiaria: 0,
  valorEstimado: 0
});

const calcularHoras = (entrada: string | null, saida: string | null): number => {
  if (!entrada || !saida) return 0;
  const diff = new Date(saida).getTime() - new Date(entrada).getTime();
  return diff / (1000 * 60 * 60);
};

const calculateResumo = () => {
  let totalHoras = 0;
  const projetosSet = new Set<number>();
  const diasSet = new Set<string>();
  let valorTotal = 0;

  registrosFiltrados.value.forEach(reg => {
    const horas = calcularHoras(reg.horaEntrada, reg.horaSaida);
    totalHoras += horas;
    
    if (reg.projetoID) projetosSet.add(reg.projetoID);
    if (reg.data) diasSet.add(new Date(reg.data).toDateString());
  });

  const totalDias = diasSet.size;
  const mediaDiaria = totalDias > 0 ? totalHoras / totalDias : 0;

  resumo.value = {
    totalHoras,
    totalRegistros: registrosFiltrados.value.length,
    totalDias,
    projetosAtivos: projetosSet.size,
    mediaDiaria: Math.round(mediaDiaria * 10) / 10,
    valorEstimado: valorTotal
  };
};

// Horas por Projeto
const horasPorProjeto = computed(() => {
  const map = new Map<number, { projetoID: number; nome: string; horas: number }>();

  registrosFiltrados.value.forEach(reg => {
    if (reg.projetoID && reg.projeto) {
      const horas = calcularHoras(reg.horaEntrada, reg.horaSaida);
      if (!map.has(reg.projetoID)) {
        map.set(reg.projetoID, { projetoID: reg.projetoID, nome: reg.projeto.nome, horas: 0 });
      }
      map.get(reg.projetoID)!.horas += horas;
    }
  });

  return Array.from(map.values()).sort((a, b) => b.horas - a.horas);
});

const maxHorasProjeto = computed(() => {
  return Math.max(...horasPorProjeto.value.map(item => item.horas), 1);
});

// Horas por Status
const horasPorStatus = computed(() => {
  const map = new Map<number, { statusID: number; descricao: string; horas: number }>();

  registrosFiltrados.value.forEach(reg => {
    if (reg.statusID && reg.status) {
      const horas = calcularHoras(reg.horaEntrada, reg.horaSaida);
      if (!map.has(reg.statusID)) {
        map.set(reg.statusID, { statusID: reg.statusID, descricao: reg.status.descricao, horas: 0 });
      }
      map.get(reg.statusID)!.horas += horas;
    }
  });

  return Array.from(map.values()).sort((a, b) => b.horas - a.horas);
});

// Evolução Diária
const evolucaoDiaria = computed(() => {
  const map = new Map<string, { data: string; diaSemana: string; horas: number }>();
  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  registrosFiltrados.value.forEach(reg => {
    const data = new Date(reg.data);
    const dataStr = data.toDateString();
    const horas = calcularHoras(reg.horaEntrada, reg.horaSaida);
    
    if (!map.has(dataStr)) {
      map.set(dataStr, {
        data: dataStr,
        diaSemana: diasSemana[data.getDay()],
        horas: 0
      });
    }
    map.get(dataStr)!.horas += horas;
  });

  return Array.from(map.values())
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
    .slice(-7);
});

const maxHorasDia = computed(() => {
  return Math.max(...evolucaoDiaria.value.map(dia => dia.horas), 1);
});

// Helpers
const formatHours = (horas: number): string => {
  return horas.toFixed(1).replace('.0', '');
};

const formatCurrency = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'EUR'
  }).format(valor);
};

const getStatusClass = (status: string): string => {
  const statusLower = status?.toLowerCase() || '';
  if (statusLower.includes('work')) return 'status-work';
  if (statusLower.includes('stand')) return 'status-standby';
  if (statusLower.includes('travel')) return 'status-travel';
  return 'status-default';
};

const handleRefresh = async () => {
  await fetchData();
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.relatorios-content {
  --background: var(--ion-background-color);
}

/* Filtros */
.filters-section {
  padding: 8px;
}

.filters-card {
  margin: 0;
  border-radius: 8px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-item ion-label {
  font-size: 9px;
  font-weight: 600;
  color: var(--ion-color-medium);
  text-transform: uppercase;
}

/* Summary Section */
.summary-section {
  padding: 0 8px 8px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.summary-grid.list-view {
  grid-template-columns: 1fr;
}

.summary-card {
  margin: 0;
  border-radius: 8px;
  padding: 2px;
}

.summary-card.primary {
  border-left: 2px solid var(--ion-color-primary);
}

.summary-card.success {
  border-left: 2px solid var(--ion-color-success);
}

.summary-card.warning {
  border-left: 2px solid var(--ion-color-warning);
}

.summary-card.info {
  border-left: 2px solid var(--ion-color-tertiary);
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 6px;
}

.summary-icon {
  font-size: 14px;
  opacity: 0.8;
}

.summary-card.primary .summary-icon { color: var(--ion-color-primary); }
.summary-card.success .summary-icon { color: var(--ion-color-success); }
.summary-card.warning .summary-icon { color: var(--ion-color-warning); }
.summary-card.info .summary-icon { color: var(--ion-color-tertiary); }

.summary-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--ion-color-dark);
  line-height: 1;
  margin-top: 6px;
}

.summary-trend {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-top: 4px;
  font-size: 9px;
  color: var(--ion-color-medium);
}

.summary-trend ion-icon {
  font-size: 10px;
}

/* Reports Section */
.reports-section {
  padding: 0 8px 16px;
}

.report-card {
  margin-bottom: 8px;
  border-radius: 8px;
}

/* Project Bars */
.project-bars {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.project-bar-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.project-bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.project-bar-name {
  font-size: 11px;
  font-weight: 600;
  color: var(--ion-color-dark);
}

.project-bar-value {
  font-size: 11px;
  font-weight: 700;
  color: var(--ion-color-primary);
}

.project-bar-track {
  height: 5px;
  background: var(--ion-color-light);
  border-radius: 2px;
  overflow: hidden;
}

.project-bar-fill {
  height: 100%;
  background: var(--ion-color-primary);
  border-radius: 2px;
  transition: width 0.3s ease;
}

/* Status Grid */
.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 8px;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px;
  background: var(--ion-color-light);
  border-radius: 6px;
}

.status-badge {
  font-size: 9px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 10px;
  text-transform: uppercase;
}

.status-work {
  background: rgba(var(--ion-color-success-rgb), 0.15);
  color: var(--ion-color-success);
}

.status-standby {
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  color: var(--ion-color-warning);
}

.status-travel {
  background: rgba(var(--ion-color-tertiary-rgb), 0.15);
  color: var(--ion-color-tertiary);
}

.status-default {
  background: rgba(var(--ion-color-primary-rgb), 0.15);
  color: var(--ion-color-primary);
}

.status-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--ion-color-dark);
}

/* Daily Chart */
.daily-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 120px;
  gap: 6px;
}

.daily-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.daily-bar-value {
  font-size: 9px;
  font-weight: 600;
  color: var(--ion-color-medium);
}

.daily-bar-fill {
  width: 100%;
  max-width: 32px;
  background: linear-gradient(to top, var(--ion-color-primary), var(--ion-color-primary-shade));
  border-radius: 3px 3px 0 0;
  min-height: 3px;
  transition: height 0.3s ease;
}

.daily-bar-label {
  font-size: 9px;
  font-weight: 600;
  color: var(--ion-color-medium);
}

/* Empty Report */
.empty-report {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 12px;
  text-align: center;
}

.empty-report ion-icon {
  font-size: 36px;
  color: var(--ion-color-light);
  margin-bottom: 8px;
}

.empty-report p {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin: 0;
}
</style>
