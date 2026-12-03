import { Router } from 'express';
import { dashboard, deleteBudget, listBudgets, report, upsertBudget } from '../controllers/financeController.js';

const router = Router();

router.get('/dashboard', dashboard);
router.get('/reports', report);
router.get('/budgets', listBudgets);
router.put('/budgets', upsertBudget);
router.delete('/budgets/:id', deleteBudget);

export default router;
