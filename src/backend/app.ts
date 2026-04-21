/**
 * Módulo: app.ts
 * Propósito: Configuração do servidor Express, Middlewares e Rotas.
 * Camada profissional de separação entre configuração e levantamento do serviço.
 */

import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { errorHandler } from './middleware/ErrorHandler';

// Configuração para __dirname em módulos ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Importação das rotas
import { routes } from './routes';

const app = express();

// Middlewares Globais
app.use(cors()); // Permite requisições de outras origens (Front-end)
app.use(express.json()); // Habilita o parsing de JSON no corpo das requisições

// Acoplamento da API
app.use('/api', routes);

// Servir arquivos estáticos do Frontend (Vue/Ionic) em Produção
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction) {
  const distPath = path.join(__dirname, '../../dist');
  app.use(express.static(distPath));

  // Fallback para SPA (Single Page Application)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Importação do database client
import { prisma } from './database/client';

// Rota de Check Saúde (Health Check) com verificação de Banco
app.get('/health', async (req, res) => {
  try {
    // Tenta realizar uma operação simples de leitura
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ 
      status: 'OK', 
      database: 'connected', 
      message: 'Backend e Banco de Dados estão operacionais' 
    });
  } catch (error) {
    return res.status(503).json({ 
      status: 'error', 
      database: 'disconnected', 
      message: 'Erro ao conectar ao banco de dados' 
    });
  }
});

// Middleware Final de Erros
app.use(errorHandler);

export { app };
