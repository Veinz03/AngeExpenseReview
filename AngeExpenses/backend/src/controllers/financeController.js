import { asyncHandler } from '../middleware/errors.js';
import { getBudgets, getDashboard, getReport, removeBudget, saveBudget } from '../services/finance.js';
import { validateBudget, validateId, validateMonth } from '../services/validation.js';

function requestedMonth(value) {
  return value ? validateMonth(value) : new Date().toISOString().slice(0, 7);
}

export const dashboard = asyncHandler(async (req, res) => {
  res.json(await getDashboard(requestedMonth(req.query.month)));
});

export const report = asyncHandler(async (req, res) => {
  res.json(await getReport(requestedMonth(req.query.month)));
});

export const listBudgets = asyncHandler(async (req, res) => {
  res.json(await getBudgets(requestedMonth(req.query.month)));
});

export const upsertBudget = asyncHandler(async (req, res) => {
  res.status(201).json(await saveBudget(validateBudget(req.body)));
});

export const deleteBudget = asyncHandler(async (req, res) => {
  if (!await removeBudget(validateId(req.params.id))) {
    return res.status(404).json({ error: 'Budget not found.' });
  }
  res.status(204).end();
});
