import { Router } from 'express';
import { RotacaoController } from '../controllers/RotacaoController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const router = Router();
const rotacaoController = new RotacaoController();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.get('/', (req, res) => rotacaoController.index(req, res));
router.post('/', (req, res) => rotacaoController.create(req, res));
router.delete('/:id', (req, res) => rotacaoController.delete(req, res));

export default router;
