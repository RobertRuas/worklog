<!-- 
Módulo: ProjetosList.vue 
Propósito: Listagem de projetos com dados reais da API.
-->
<template>
  <div class="projects-list-container">
    <ion-searchbar 
      v-model="searchQuery" 
      placeholder="Buscar projeto..." 
      class="custom-search"
    ></ion-searchbar>

    <div v-if="loading" class="ion-text-center ion-padding">
      <ion-spinner name="crescent"></ion-spinner>
    </div>

    <ion-list v-else :inset="true" class="ion-no-margin">
      <ion-item-sliding v-for="projeto in filteredProjetos" :key="projeto.uniqueID">
        <ion-item :button="true" @click="$emit('edit', projeto)">
          <div slot="start" class="flag-container">{{ projeto.flag }}</div>
          <ion-label>
            <div class="projeto-row-main">
              <div class="projeto-info-col">
                <h3 class="projeto-nome">{{ projeto.nome }}</h3>
                <span class="projeto-pais-small">{{ projeto.pais }}</span>
              </div>
              
              <div class="projeto-stats-pill">
                <span class="stat-mini" v-if="projeto.projetoFuncoes?.length">
                  <ion-icon :icon="personOutline"></ion-icon> {{ projeto.projetoFuncoes.length }}
                </span>
                <span class="stat-mini" v-if="projeto.projetoEscopos?.length">
                  <ion-icon :icon="briefcaseOutline"></ion-icon> {{ projeto.projetoEscopos.length }}
                </span>
                <span class="stat-mini" v-if="projeto.projetoTurbinas?.length">
                  <ion-icon :icon="constructOutline"></ion-icon> {{ projeto.projetoTurbinas.length }}
                </span>
              </div>
            </div>
          </ion-label>
        </ion-item>

        <ion-item-options side="end">
          <ion-item-option color="danger" @click="$emit('delete', projeto.uniqueID)">
            <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
          </ion-item-option>
        </ion-item-options>
      </ion-item-sliding>

      <div v-if="filteredProjetos.length === 0" class="empty-state">
        <ion-icon :icon="folderOpenOutline"></ion-icon>
        <p>Nenhum projeto encontrado</p>
      </div>
    </ion-list>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  IonList, IonItem, IonLabel, IonBadge, IonSpinner, IonSearchbar, 
  IonItemSliding, IonItemOptions, IonItemOption, IonIcon 
} from '@ionic/vue';
import { trashOutline, folderOpenOutline, personOutline, briefcaseOutline, constructOutline } from 'ionicons/icons';

interface Projeto {
  uniqueID: number;
  nome: string;
  pais: string;
  flag: string;
  projetoFuncoes?: any[];
  projetoEscopos?: any[];
  projetoTurbinas?: any[];
}

const props = defineProps<{
  projetos: Projeto[];
  loading: boolean;
}>();

defineEmits(['edit', 'delete']);

const searchQuery = ref('');

const filteredProjetos = computed(() => {
  if (!searchQuery.value) return props.projetos;
  const query = searchQuery.value.toLowerCase();
  return props.projetos.filter(p => 
    p.nome.toLowerCase().includes(query)
  );
});
</script>

<style scoped>
.flag-container {
  font-size: 24px;
  margin-right: 12px;
}

.projeto-row-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.projeto-info-col {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.projeto-nome {
  font-weight: 700;
  font-size: 14px;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.projeto-pais-small {
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  opacity: 0.4;
  margin-top: 2px;
}

.projeto-stats-pill {
  display: flex;
  gap: 8px;
  background: rgba(0, 122, 255, 0.08);
  padding: 4px 10px;
  border-radius: 20px;
  flex-shrink: 0;
}

.stat-mini {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 700;
  color: var(--ion-color-primary);
}

.stat-mini ion-icon {
  font-size: 13px;
}

.custom-search {
  padding: 4px 12px;
  --background: var(--ion-item-background);
  --border-radius: 6px;
  --height: 28px;
  font-size: 12px;
  min-height: 36px;
  opacity: 0.8;
}

.empty-state {
  text-align: center;
  padding: 40px;
  opacity: 0.3;
}

.empty-state ion-icon {
  font-size: 48px;
  margin-bottom: 8px;
}
</style>
