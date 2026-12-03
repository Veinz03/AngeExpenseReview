import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import {
  addExpense,
  addExpensesBulk,
  editExpense,
  listExpenses,
  removeExpense,
} from '../controllers/recordController.js';

const router = Router();

router.get('/', asyncHandler(listExpenses));
router.post('/bulk', addExpensesBulk);
router.post('/', asyncHandler(addExpense));
router.put('/:id', editExpense);
router.delete('/:id', removeExpense);

export default router;
