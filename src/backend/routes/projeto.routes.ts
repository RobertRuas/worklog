/**
 * Módulo: projeto.routes.ts
 * Propósito: Definição de rotas para o módulo de Projetos.
 */

import { Router } from 'express';
import { ProjetoController } from '../controllers/ProjetoController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const projetoRoutes = Router();
const projetoController = new ProjetoController();

// Todas as rotas de projetos exigem autenticação
projetoRoutes.use(authMiddleware);

projetoRoutes.get('/', projetoController.list);
projetoRoutes.post('/', projetoController.create);
projetoRoutes.put('/:id', projetoController.update);
projetoRoutes.delete('/:id', projetoController.delete);

export { projetoRoutes };
