/**
 * Módulo: index.ts (Backend Entrypoint)
 * Propósito: Inicializar o servidor HTTP e escutar em uma porta específica.
 * Este é o arquivo que deve ser executado para rodar o backend.
 */

import 'dotenv/config'; // Carrega variáveis de ambiente do arquivo .env
import { app } from './app';

const PORT = Number(process.env.PORT) || 3333;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor Backend Worklog rodando em Rede Local (0.0.0.0:${PORT})`);
});
