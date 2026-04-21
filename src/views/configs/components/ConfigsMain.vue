<!-- 
Módulo: ConfigsMain.vue 
Propósito: Container de conteúdo para o módulo de configurações.
-->
<template>
  <div class="configs-content">
    <ConfigsList 
      @manageWtg="$emit('manageWtg')" 
      @manageEmpresas="$emit('manageEmpresas')"
      @manageRotacoes="$emit('manageRotacoes')"
      @manageConta="$emit('manageConta')"
    />
  </div>
</template>

<script setup lang="ts">
import ConfigsList from './ConfigsList.vue';
</script>

<style scoped>
.configs-content {
  padding-bottom: 20px;
}
</style>
