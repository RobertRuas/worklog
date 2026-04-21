/*
 * Módulo: main.ts
 * Propósito: Ponto principal de entrada (Entrypoint) da aplicação Vue. Aqui inicializamos os plugins, o Ionic, o roteador e os manipuladores de estado.
 */

import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';

import { IonicVue } from '@ionic/vue';

// ==========================================
// Importações de CSS Núcleo do Ionic para funcionamento adequado
// ==========================================
import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';
import '@ionic/vue/css/palettes/dark.system.css';

// Estilos de variáveis globais e tokens criados
import './theme/variables.css';

const app = createApp(App);

// ==========================================
// Configurações e Plugins Iniciais
// ==========================================

const pinia = createPinia();

app.use(pinia); // Adicionamos a camada de Estado
app.use(router); // Adicionamos a camada de Rotas
app.use(IonicVue, {
  mode: 'ios' // Configuração central: Força o aspecto nativo de iOS (para fluidez visual e consistência)
});

// A inicialização precisa aguardar a resolução das rotas pelo Vue-Router.
router.isReady().then(() => {
  app.mount('#app');
});
