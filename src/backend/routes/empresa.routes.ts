/**
 * Módulo: empresa.routes.ts
 * Propósito: Rotas para gerenciamento de empresas.
 */

import { Router } from 'express';
import { EmpresaController } from '../controllers/EmpresaController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const empresaRoutes = Router();
const empresaController = new EmpresaController();

empresaRoutes.use(authMiddleware);

empresaRoutes.get('/', empresaController.list);
empresaRoutes.post('/', empresaController.create);
empresaRoutes.put('/:id', empresaController.update);
empresaRoutes.delete('/:id', empresaController.delete);

export { empresaRoutes };
