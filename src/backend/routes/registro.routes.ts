/**
 * Módulo: registro.routes.ts
 * Propósito: Rotas para registros de trabalho.
 */

import { Router } from 'express';
import { RegistroController } from '../controllers/RegistroController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const registroRoutes = Router();
const registroController = new RegistroController();

registroRoutes.use(authMiddleware);

registroRoutes.get('/', registroController.list);
registroRoutes.post('/', registroController.create);
registroRoutes.put('/:id', registroController.update);
registroRoutes.delete('/:id', registroController.delete);

export { registroRoutes };
