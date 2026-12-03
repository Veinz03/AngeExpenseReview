export const EXPENSE_CATEGORIES = [
  'Food & Drinks',
  'Transportation',
  'Shopping',
  'Groceries',
  'Healthcare',
  'Dental Supplies',
  'Personal Care',
  'Entertainment',
  'Bills & Utilities',
  'Education',
  'Savings',
  'Other',
];

export const INCOME_SOURCES = [
  'Dental Practice',
  'Salary',
  'Allowance',
  'Freelance',
  'Other Income',
];

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requiredText(value, field, max = 140) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw invalid(`${field} is required and must be no more than ${max} characters.`);
  }
  return value.trim();
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw invalid('Date must be a valid YYYY-MM-DD date.');
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw invalid('Date must be a valid YYYY-MM-DD date.');
  }
  return value;
}

function validAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 9999999999.99 || !/^\d+(\.\d{1,2})?$/.test(String(value))) {
    throw invalid('Amount must be greater than zero and have no more than two decimal places.');
  }
  return amount;
}

export function validateExpense(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw invalid('Expense details are required.');
  const category = requiredText(input.category, 'Category', 60);
  if (!EXPENSE_CATEGORIES.includes(category)) throw invalid('Choose a valid expense category.');
  return {
    date: validDate(input.date),
    description: requiredText(input.description, 'Description'),
    category,
    amount: validAmount(input.amount),
  };
}

export function validateIncome(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw invalid('Income details are required.');
  const source = requiredText(input.source, 'Income source', 60);
  if (!INCOME_SOURCES.includes(source)) throw invalid('Choose a valid income source.');
  const description = input.description === undefined || input.description === ''
    ? ''
    : requiredText(input.description, 'Description');
  return {
    date: validDate(input.date),
    source,
    description,
    amount: validAmount(input.amount),
  };
}

export function validateBulkExpenses(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > 200) {
    throw invalid('Add between 1 and 200 expenses at a time.');
  }
  return input.map((row, index) => {
    try {
      return validateExpense(row);
    } catch (error) {
      error.message = `Row ${index + 1}: ${error.message}`;
      throw error;
    }
  });
}

export function validateBudget(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw invalid('Budget details are required.');
  const month = requiredText(input.month, 'Month', 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw invalid('Month must use the YYYY-MM format.');
  const category = input.category == null || input.category === '' ? null : requiredText(input.category, 'Category', 60);
  if (category && !EXPENSE_CATEGORIES.includes(category)) throw invalid('Choose a valid expense category.');
  return { month, category, amount: validAmount(input.amount) };
}

export function validateMonth(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw invalid('Month must use the YYYY-MM format.');
  }
  return value;
}

export function validateId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw invalid('Record ID must be a positive integer.');
  return id;
}
