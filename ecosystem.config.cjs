/**
 * Módulo: ecosystem.config.cjs
 * Propósito: Configuração do PM2 para gerenciamento de processos na VPS.
 * Utiliza tsx para rodar TypeScript diretamente em produção para simplicidade.
 */

module.exports = {
  apps: [
    {
      name: 'worklog-backend',
      script: 'npm',
      args: 'run prod:start',
      env: {
        NODE_ENV: 'production',
        PORT: 3333
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G'
    }
  ]
};
