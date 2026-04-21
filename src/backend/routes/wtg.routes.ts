/**
 * Módulo: wtg.routes.ts
 * Propósito: Rotas para gerenciamento de parâmetros WTG.
 */

import { Router } from 'express';
import { WtgController } from '../controllers/WtgController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const wtgRoutes = Router();
const wtgController = new WtgController();

wtgRoutes.use(authMiddleware);

wtgRoutes.get('/', wtgController.list);
wtgRoutes.post('/', wtgController.create);
wtgRoutes.put('/:id', wtgController.update);
wtgRoutes.delete('/:id', wtgController.delete);

export { wtgRoutes };
