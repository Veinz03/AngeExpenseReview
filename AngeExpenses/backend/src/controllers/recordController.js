import { asyncHandler } from '../middleware/errors.js';
import { createExpensesTransaction, createRecord, deleteRecord, listRecords, updateRecord } from '../services/records.js';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  validateBulkExpenses,
  validateExpense,
  validateId,
  validateIncome,
} from '../services/validation.js';

function parseDateFilter(value, field) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const error = new Error(`${field} must use the YYYY-MM-DD format.`);
    error.status = 400;
    throw error;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    const error = new Error(`${field} must be a valid date.`);
    error.status = 400;
    throw error;
  }
  return value;
}

function filtersFromRequest(req, type) {
  const { from, to, search, order } = req.query;
  if (search !== undefined && (typeof search !== 'string' || search.length > 100)) {
    const error = new Error('Search must be no more than 100 characters.');
    error.status = 400;
    throw error;
  }
  if (order !== undefined && !['newest', 'oldest'].includes(order)) {
    const error = new Error('Sort order must be newest or oldest.');
    error.status = 400;
    throw error;
  }
  const filters = {
    from: parseDateFilter(from, 'From date'),
    to: parseDateFilter(to, 'To date'),
    search: search?.trim(),
    order,
  };
  if (filters.from && filters.to && filters.from > filters.to) {
    const error = new Error('From date must not be after the to date.');
    error.status = 400;
    throw error;
  }
  if (type === 'expenses' && req.query.category) {
    if (!EXPENSE_CATEGORIES.includes(req.query.category)) {
      const error = new Error('Choose a valid expense category.');
      error.status = 400;
      throw error;
    }
    filters.category = req.query.category;
  }
  if (type === 'incomes' && req.query.source) {
    if (!INCOME_SOURCES.includes(req.query.source)) {
      const error = new Error('Choose a valid income source.');
      error.status = 400;
      throw error;
    }
    filters.source = req.query.source;
  }
  return filters;
}

export function listExpenses(req, res) {
  return listRecords('expenses', filtersFromRequest(req, 'expenses')).then((records) => res.json(records));
}

export function addExpense(req, res) {
  return createRecord('expenses', validateExpense(req.body)).then((record) => res.status(201).json(record));
}

export const addExpensesBulk = asyncHandler(async (req, res) => {
  const records = await createExpensesTransaction(validateBulkExpenses(req.body?.expenses));
  res.status(201).json({ records, count: records.length });
});

export const editExpense = asyncHandler(async (req, res) => {
  const record = await updateRecord('expenses', validateId(req.params.id), validateExpense(req.body));
  if (!record) return res.status(404).json({ error: 'Expense not found.' });
  res.json(record);
});

export const removeExpense = asyncHandler(async (req, res) => {
  if (!await deleteRecord('expenses', validateId(req.params.id))) {
    return res.status(404).json({ error: 'Expense not found.' });
  }
  res.status(204).end();
});

export function listIncomes(req, res) {
  return listRecords('incomes', filtersFromRequest(req, 'incomes')).then((records) => res.json(records));
}

export function addIncome(req, res) {
  return createRecord('incomes', validateIncome(req.body)).then((record) => res.status(201).json(record));
}

export const editIncome = asyncHandler(async (req, res) => {
  const record = await updateRecord('incomes', validateId(req.params.id), validateIncome(req.body));
  if (!record) return res.status(404).json({ error: 'Income record not found.' });
  res.json(record);
});

export const removeIncome = asyncHandler(async (req, res) => {
  if (!await deleteRecord('incomes', validateId(req.params.id))) {
    return res.status(404).json({ error: 'Income record not found.' });
  }
  res.status(204).end();
});
