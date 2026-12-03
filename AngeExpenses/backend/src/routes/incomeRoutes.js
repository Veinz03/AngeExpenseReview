import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { addIncome, editIncome, listIncomes, removeIncome } from '../controllers/recordController.js';

const router = Router();

router.get('/', asyncHandler(listIncomes));
router.post('/', asyncHandler(addIncome));
router.put('/:id', editIncome);
router.delete('/:id', removeIncome);

export default router;
