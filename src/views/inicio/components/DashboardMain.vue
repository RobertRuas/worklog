<!-- 
Módulo: DashboardMain.vue 
Propósito: Dashboard principal com resumo anual e da última temporada.
Design minimalista e profissional com indicadores visuais.
-->
<template>
  <div class="dashboard-container">
    <!-- Pull to Refresh -->
    <PullToRefresh :on-refresh="handleRefresh" />
    
    <!-- Saudação e Data - BEM DISCRETO -->
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="greeting">Olá, {{ userName }}</h1>
        <p class="current-date">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Última Temporada - DESTAQUE PRINCIPAL -->
    <section class="dashboard-section destaque-section" v-if="ultimaRotacao">
      <h2 class="section-title section-title-primary">Temporada Atual</h2>
      
      <div class="rotacao-card rotacao-card-destaque">
        <div class="rotacao-header">
          <div class="rotacao-info">
            <h3 class="rotacao-nome rotacao-nome-destaque">{{ ultimaRotacao.descricao }}</h3>
            <p class="rotacao-periodo rotacao-periodo-destaque">{{ formatarPeriodo(ultimaRotacao.registros) }}</p>
          </div>
          <div class="rotacao-badge rotacao-badge-destaque">
            <ion-icon :icon="repeatOutline"></ion-icon>
          </div>
        </div>

        <div class="rotacao-stats rotacao-stats-destaque">
          <div class="rotacao-stat rotacao-stat-primary">
            <span class="rotacao-stat-value rotacao-stat-value-destaque">{{ formatHours(ultimaRotacaoStats.totalHoras) }}</span>
            <span class="rotacao-stat-label rotacao-stat-label-destaque">Horas</span>
          </div>
          <div class="rotacao-stat rotacao-stat-success">
            <span class="rotacao-stat-value rotacao-stat-value-destaque">{{ ultimaRotacaoStats.totalRegistros }}</span>
            <span class="rotacao-stat-label rotacao-stat-label-destaque">Registros</span>
          </div>
          <div class="rotacao-stat rotacao-stat-warning">
            <span class="rotacao-stat-value rotacao-stat-value-destaque">{{ ultimaRotacaoStats.totalDias }}</span>
            <span class="rotacao-stat-label rotacao-stat-label-destaque">Dias</span>
          </div>
          <div class="rotacao-stat rotacao-stat-info">
            <span class="rotacao-stat-value rotacao-stat-value-destaque">{{ ultimaRotacaoStats.projetos.length }}</span>
            <span class="rotacao-stat-label rotacao-stat-label-destaque">Projetos</span>
          </div>
        </div>

        <div class="rotacao-projetos rotacao-projetos-destaque" v-if="ultimaRotacaoStats.projetos.length > 0">
          <h4 class="projetos-title projetos-title-destaque">Projetos</h4>
          <div class="projeto-tags projeto-tags-destaque">
            <span 
              v-for="projeto in ultimaRotacaoStats.projetos" 
              :key="projeto.id"
              class="projeto-tag projeto-tag-destaque"
            >
              {{ projeto.nome }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Mensagem quando não há dados -->
    <section class="dashboard-section" v-else>
      <div class="empty-state">
        <ion-icon :icon="calendarClearOutline"></ion-icon>
        <h3>Nenhuma temporada registrada</h3>
        <p>Comece registrando suas horas de trabalho</p>
      </div>
    </section>

    <!-- Resumo Anual - SECUNDÁRIO -->
    <section class="dashboard-section resumo-anual-section">
      <h2 class="section-title section-title-secondary">Resumo {{ currentYear }}</h2>
      
      <div class="stats-grid stats-grid-compact">
        <div class="stat-card stat-card-compact primary">
          <div class="stat-icon stat-icon-compact">
            <ion-icon :icon="timeOutline"></ion-icon>
          </div>
          <div class="stat-content stat-content-compact">
            <span class="stat-value stat-value-compact">{{ formatHours(anualStats.totalHoras) }}</span>
            <span class="stat-label stat-label-compact">Horas</span>
          </div>
        </div>

        <div class="stat-card stat-card-compact secondary">
          <div class="stat-icon stat-icon-compact">
            <ion-icon :icon="documentTextOutline"></ion-icon>
          </div>
          <div class="stat-content stat-content-compact">
            <span class="stat-value stat-value-compact">{{ anualStats.totalRegistros }}</span>
            <span class="stat-label stat-label-compact">Registros</span>
          </div>
        </div>

        <div class="stat-card stat-card-compact tertiary">
          <div class="stat-icon stat-icon-compact">
            <ion-icon :icon="folderOutline"></ion-icon>
          </div>
          <div class="stat-content stat-content-compact">
            <span class="stat-value stat-value-compact">{{ anualStats.totalProjetos }}</span>
            <span class="stat-label stat-label-compact">Projetos</span>
          </div>
        </div>

        <div class="stat-card stat-card-compact quaternary">
          <div class="stat-icon stat-icon-compact">
            <ion-icon :icon="calendarOutline"></ion-icon>
          </div>
          <div class="stat-content stat-content-compact">
            <span class="stat-value stat-value-compact">{{ anualStats.totalDias }}</span>
            <span class="stat-label stat-label-compact">Dias</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { IonIcon } from '@ionic/vue';
import { 
  timeOutline, 
  documentTextOutline, 
  folderOutline, 
  calendarOutline,
  repeatOutline,
  calendarClearOutline
} from 'ionicons/icons';
import PullToRefresh from '../../../components/PullToRefresh.vue';
import api from '../../../api/api';
import { useAuthStore } from '../../../stores/auth';

const authStore = useAuthStore();

// Dados do usuário
const userName = computed(() => {
  return authStore.user?.nome?.split(' ')[0] || 'Usuário';
});

// Data atual formatada
const currentDate = computed(() => {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return now.toLocaleDateString('pt-BR', options);
});

const currentYear = computed(() => new Date().getFullYear());

// Estatísticas anuais
const anualStats = ref({
  totalHoras: 0,
  totalRegistros: 0,
  totalProjetos: 0,
  totalDias: 0
});

// Última rotação
const ultimaRotacao = ref<any>(null);
const ultimaRotacaoStats = ref({
  totalHoras: 0,
  totalRegistros: 0,
  totalDias: 0,
  projetos: [] as Array<{ id: number; nome: string }>
});

// Formatar horas
const formatHours = (horas: number): string => {
  return horas.toFixed(1).replace('.0', '');
};

// Calcular horas entre dois timestamps
const calcularHoras = (entrada: string | null, saida: string | null): number => {
  if (!entrada || !saida) return 0;
  const entradaDate = new Date(entrada);
  const saidaDate = new Date(saida);
  const diffMs = saidaDate.getTime() - entradaDate.getTime();
  return diffMs / (1000 * 60 * 60);
};

// Formatar período da rotação
const formatarPeriodo = (registros: any[]): string => {
  if (!registros || registros.length === 0) return '';
  
  const datas = registros.map(r => new Date(r.data).getTime()).sort((a, b) => a - b);
  const primeiraData = new Date(datas[0]);
  const ultimaData = new Date(datas[datas.length - 1]);
  
  const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
  const inicio = primeiraData.toLocaleDateString('pt-BR', options);
  const fim = ultimaData.toLocaleDateString('pt-BR', options);
  
  return `${inicio} - ${fim}`;
};

// Buscar dados do dashboard
const fetchDashboardData = async () => {
  try {
    const year = currentYear.value;
    const dataInicio = `${year}-01-01`;
    const dataFim = `${year}-12-31`;

    // Buscar todos os registros do ano
    const response = await api.get('/registros', {
      params: { dataInicio, dataFim }
    });

    const registros = response.data;

    // Calcular estatísticas anuais
    let totalHoras = 0;
    const projetosMap = new Map<number, string>();
    const diasUnicos = new Set<string>();

    registros.forEach((reg: any) => {
      // Calcular horas
      if (reg.horaEntrada && reg.horaSaida) {
        totalHoras += calcularHoras(reg.horaEntrada, reg.horaSaida);
      }

      // Contar projetos únicos
      if (reg.projetoID && reg.projeto) {
        projetosMap.set(reg.projetoID, reg.projeto.nome);
      }

      // Contar dias únicos
      const dataStr = new Date(reg.data).toDateString();
      diasUnicos.add(dataStr);
    });

    anualStats.value = {
      totalHoras,
      totalRegistros: registros.length,
      totalProjetos: projetosMap.size,
      totalDias: diasUnicos.size
    };

    // Buscar última rotação
    const rotacoesResponse = await api.get('/rotacoes');
    const rotacoes = rotacoesResponse.data;

    if (rotacoes && rotacoes.length > 0) {
      const ultimaRotacaoData = rotacoes[0];
      
      // Buscar registros da última rotação
      const registrosRotacaoResponse = await api.get('/registros', {
        params: { rotacaoID: ultimaRotacaoData.uniqueID }
      });

      const registrosRotacao = registrosRotacaoResponse.data;

      // Calcular estatísticas da rotação
      let totalHorasRotacao = 0;
      const projetosRotacaoMap = new Map<number, string>();
      const diasUnicosRotacao = new Set<string>();

      registrosRotacao.forEach((reg: any) => {
        if (reg.horaEntrada && reg.horaSaida) {
          totalHorasRotacao += calcularHoras(reg.horaEntrada, reg.horaSaida);
        }

        if (reg.projetoID && reg.projeto) {
          projetosRotacaoMap.set(reg.projetoID, reg.projeto.nome);
        }

        const dataStr = new Date(reg.data).toDateString();
        diasUnicosRotacao.add(dataStr);
      });

      ultimaRotacao.value = {
        ...ultimaRotacaoData,
        registros: registrosRotacao
      };

      ultimaRotacaoStats.value = {
        totalHoras: totalHorasRotacao,
        totalRegistros: registrosRotacao.length,
        totalDias: diasUnicosRotacao.size,
        projetos: Array.from(projetosRotacaoMap.entries()).map(([id, nome]) => ({ id, nome }))
      };
    }
  } catch (error) {
    console.error('Erro ao buscar dados do dashboard:', error);
  }
};

const handleRefresh = async () => {
  await fetchDashboardData();
};

onMounted(() => {
  fetchDashboardData();
});
</script>

<style scoped>
.dashboard-container {
  padding: 12px;
  padding-bottom: 24px;
}

/* Header */
.dashboard-header {
  margin-bottom: 16px;
}

.greeting {
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-color-medium);
  margin: 0 0 2px 0;
}

.current-date {
  font-size: 9px;
  color: var(--ion-color-step-400);
  margin: 0;
  text-transform: capitalize;
  opacity: 0.7;
}

/* Sections */
.dashboard-section {
  margin-bottom: 16px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--ion-color-dark);
  margin: 0 0 10px 0;
}

.section-title-primary {
  font-size: 14px;
  font-weight: 700;
  color: var(--ion-color-primary);
}

.section-title-secondary {
  font-size: 12px;
  font-weight: 600;
  color: var(--ion-color-medium);
  margin-bottom: 8px;
}

/* Resumo Anual - Compacto */
.resumo-anual-section {
  opacity: 0.85;
}

.stats-grid-compact {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.stat-card-compact {
  background: var(--ion-background-color);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s;
}

.stat-card-compact:active {
  transform: scale(0.98);
}

.stat-card-compact.primary {
  border-left: 2px solid var(--ion-color-primary);
}

.stat-card-compact.secondary {
  border-left: 2px solid var(--ion-color-success);
}

.stat-card-compact.tertiary {
  border-left: 2px solid var(--ion-color-warning);
}

.stat-card-compact.quaternary {
  border-left: 2px solid var(--ion-color-danger);
}

.stat-icon-compact {
  width: 30px;
  height: 30px;
  min-width: 30px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
}

.stat-card-compact.primary .stat-icon-compact {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  color: var(--ion-color-primary);
}

.stat-card-compact.secondary .stat-icon-compact {
  background: rgba(var(--ion-color-success-rgb), 0.1);
  color: var(--ion-color-success);
}

.stat-card-compact.tertiary .stat-icon-compact {
  background: rgba(var(--ion-color-warning-rgb), 0.1);
  color: var(--ion-color-warning);
}

.stat-card-compact.quaternary .stat-icon-compact {
  background: rgba(var(--ion-color-danger-rgb), 0.1);
  color: var(--ion-color-danger);
}

.stat-content-compact {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.stat-value-compact {
  font-size: 16px;
  font-weight: 700;
  color: var(--ion-color-dark);
  line-height: 1;
}

.stat-label-compact {
  font-size: 9px;
  color: var(--ion-color-medium);
}

/* Rotação Card - DESTAQUE */
.destaque-section {
  margin-bottom: 20px;
}

.rotacao-card-destaque {
  background: var(--ion-background-color);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(var(--ion-color-primary-rgb), 0.15);
}

.rotacao-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}

.rotacao-info {
  flex: 1;
}

.rotacao-nome-destaque {
  font-size: 16px;
  font-weight: 700;
  color: var(--ion-color-primary);
  margin: 0 0 3px 0;
}

.rotacao-periodo-destaque {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin: 0;
}

.rotacao-badge-destaque {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(var(--ion-color-primary-rgb), 0.15);
  color: var(--ion-color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.rotacao-stats-destaque {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--ion-color-light);
  border-bottom: 1px solid var(--ion-color-light);
  margin-bottom: 12px;
}

.rotacao-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 4px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.rotacao-stat-primary {
  background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.rotacao-stat-success {
  background: rgba(var(--ion-color-success-rgb), 0.08);
}

.rotacao-stat-warning {
  background: rgba(var(--ion-color-warning-rgb), 0.08);
}

.rotacao-stat-info {
  background: rgba(var(--ion-color-tertiary-rgb), 0.08);
}

.rotacao-stat-value-destaque {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
}

.rotacao-stat-primary .rotacao-stat-value-destaque {
  color: var(--ion-color-primary);
}

.rotacao-stat-success .rotacao-stat-value-destaque {
  color: var(--ion-color-success);
}

.rotacao-stat-warning .rotacao-stat-value-destaque {
  color: var(--ion-color-warning);
}

.rotacao-stat-info .rotacao-stat-value-destaque {
  color: var(--ion-color-tertiary);
}

.rotacao-stat-label-destaque {
  font-size: 9px;
  text-transform: uppercase;
  font-weight: 600;
}

.rotacao-stat-primary .rotacao-stat-label-destaque {
  color: var(--ion-color-primary-shade);
}

.rotacao-stat-success .rotacao-stat-label-destaque {
  color: var(--ion-color-success-shade);
}

.rotacao-stat-warning .rotacao-stat-label-destaque {
  color: var(--ion-color-warning-shade);
}

.rotacao-stat-info .rotacao-stat-label-destaque {
  color: var(--ion-color-tertiary-shade);
}

.rotacao-projetos-destaque {
  margin-top: 6px;
}

.projetos-title-destaque {
  font-size: 11px;
  font-weight: 600;
  color: var(--ion-color-dark);
  margin: 0 0 6px 0;
}

.projeto-tags-destaque {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.projeto-tag-destaque {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  color: var(--ion-color-primary);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 32px 20px;
  background: var(--ion-background-color);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.empty-state ion-icon {
  font-size: 48px;
  color: var(--ion-color-light);
  margin-bottom: 12px;
}

.empty-state h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--ion-color-dark);
  margin: 0 0 6px 0;
}

.empty-state p {
  font-size: 12px;
  color: var(--ion-color-medium);
  margin: 0;
}
</style>
