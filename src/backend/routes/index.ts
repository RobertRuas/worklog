/**
 * Módulo: routes/index.ts
 * Propósito: Centralizador de todas as rotas da API.
 */

import { Router } from 'express';
import { usuarioRoutes } from './usuario.routes';
import { authRoutes } from './auth.routes';
import { projetoRoutes } from './projeto.routes';
import { wtgRoutes } from './wtg.routes';
import { empresaRoutes } from './empresa.routes';
import { registroRoutes } from './registro.routes';
import rotacaoRoutes from './rotacao.routes';

const routes = Router();

// Acoplamento das sub-rotas
routes.use('/auth', authRoutes);
routes.use('/usuarios', usuarioRoutes);
routes.use('/projetos', projetoRoutes);
routes.use('/registros', registroRoutes);
routes.use('/parametros/wtg', wtgRoutes);
routes.use('/parametros/empresas', empresaRoutes);
routes.use('/rotacoes', rotacaoRoutes);

export { routes };
